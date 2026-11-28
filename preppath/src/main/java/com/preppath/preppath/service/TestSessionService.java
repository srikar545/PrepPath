package com.preppath.preppath.service;

import com.preppath.preppath.dto.QuestionView;
import com.preppath.preppath.dto.SessionResultResponse;
import com.preppath.preppath.dto.SessionResultResponse.AttemptResult;
import com.preppath.preppath.dto.SessionStartResponse;
import com.preppath.preppath.dto.StartSessionRequest;
import com.preppath.preppath.dto.SubmitSessionRequest;
import com.preppath.preppath.entity.Attempt;
import com.preppath.preppath.entity.Question;
import com.preppath.preppath.entity.SessionStatus;
import com.preppath.preppath.entity.TestSession;
import com.preppath.preppath.exception.NoQuestionsException;
import com.preppath.preppath.exception.SessionAlreadySubmittedException;
import com.preppath.preppath.exception.SessionNotFoundException;
import com.preppath.preppath.repository.AttemptRepository;
import com.preppath.preppath.repository.QuestionRepository;
import com.preppath.preppath.repository.TestSessionRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class TestSessionService {

    private final TestSessionRepository sessionRepo;
    private final AttemptRepository attemptRepo;
    private final QuestionRepository questionRepo;

    // Default question count read from application.properties.
    // Set app.test.question-count=10 there; can be overridden without code changes.
    @Value("${app.test.question-count:10}")
    private int defaultQuestionCount;

    public TestSessionService(TestSessionRepository sessionRepo,
                              AttemptRepository attemptRepo,
                              QuestionRepository questionRepo) {
        this.sessionRepo = sessionRepo;
        this.attemptRepo = attemptRepo;
        this.questionRepo = questionRepo;
    }

    // -----------------------------------------------------------------------
    // Start a new session
    // -----------------------------------------------------------------------

    @Transactional
    public SessionStartResponse startSession(StartSessionRequest req) {

        List<Long> topicIds = (req != null) ? req.getTopicIds() : null;
        Integer requestedCount = (req != null) ? req.getQuestionCount() : null;

        // Determine how many questions to serve.
        int count = (requestedCount != null && requestedCount > 0)
                ? requestedCount
                : defaultQuestionCount;

        // Build the question pool from the requested topics (or all topics if none given).
        List<Question> pool;
        if (topicIds == null || topicIds.isEmpty()) {
            pool = questionRepo.findAll();
        } else {
            pool = questionRepo.findByTopicIdIn(topicIds);
        }

        if (pool.isEmpty()) {
            throw new NoQuestionsException("No questions found for the selected topics.");
        }

        // Shuffle and take the first `count` questions.
        Collections.shuffle(pool);
        List<Question> selected = pool.subList(0, Math.min(count, pool.size()));

        // Persist the session.
        TestSession session = new TestSession();
        session.setStartedAt(LocalDateTime.now());
        session.setStatus(SessionStatus.ACTIVE);
        session.setTotalQuestions(selected.size());
        session = sessionRepo.save(session);

        // Persist one Attempt row per question (answers filled later on submit).
        for (Question q : selected) {
            Attempt attempt = new Attempt();
            attempt.setSession(session);
            attempt.setQuestion(q);
            attemptRepo.save(attempt);
        }

        // Build the response – questions WITHOUT correctOption.
        SessionStartResponse response = new SessionStartResponse();
        response.setSessionId(session.getId());
        response.setStartedAt(session.getStartedAt());
        response.setQuestions(selected.stream().map(this::toQuestionView).toList());
        return response;
    }

    // -----------------------------------------------------------------------
    // Submit answers and score the session
    // -----------------------------------------------------------------------

    @Transactional
    public SessionResultResponse submitSession(Long sessionId, SubmitSessionRequest req) {

        TestSession session = sessionRepo.findById(sessionId)
                .orElseThrow(() -> new SessionNotFoundException("Session not found: " + sessionId));

        if (session.getStatus() == SessionStatus.FINISHED) {
            throw new SessionAlreadySubmittedException("Session " + sessionId + " has already been submitted.");
        }

        // Load the pre-created attempt rows for this session.
        List<Attempt> attempts = attemptRepo.findBySessionId(sessionId);

        // Treat a null request or null answers list as an empty submission (all skipped).
        List<SubmitSessionRequest.AnswerItem> answerItems =
                (req != null && req.getAnswers() != null)
                        ? req.getAnswers()
                        : Collections.emptyList();

        // Map questionId -> chosenOption from submitted answers for quick lookup.
        Map<Long, String> submittedAnswers = new HashMap<>();
        for (SubmitSessionRequest.AnswerItem item : answerItems) {
            if (item == null || item.getQuestionId() == null) {
                continue;
            }
            String chosen = item.getChosenOption();
            // Treat blank strings the same as null (skipped).
            if (chosen != null && chosen.isBlank()) {
                chosen = null;
            }
            submittedAnswers.put(item.getQuestionId(), chosen);
        }

        int correct = 0;
        List<AttemptResult> results = new ArrayList<>();

        // Iterate over every attempt in the session so omitted questions are recorded
        // as skipped (chosenOption = null, correct = false) and still included in review.
        for (Attempt attempt : attempts) {
            Question q = attempt.getQuestion();
            String chosen = submittedAnswers.get(q.getId()); // null if omitted or skipped

            // A skipped question is never marked correct.
            boolean isCorrect = chosen != null && chosen.equals(q.getCorrectOption());

            attempt.setChosenOption(chosen);
            attempt.setCorrect(isCorrect);
            attemptRepo.save(attempt);

            if (isCorrect) correct++;

            // Build the per-question review item (correctOption now safe to reveal).
            AttemptResult result = new AttemptResult();
            result.setQuestionId(q.getId());
            result.setQuestionText(q.getText());
            result.setOptionA(q.getOptionA());
            result.setOptionB(q.getOptionB());
            result.setOptionC(q.getOptionC());
            result.setOptionD(q.getOptionD());
            result.setChosenOption(chosen);
            result.setCorrectOption(q.getCorrectOption());
            result.setCorrect(isCorrect);
            result.setExplanation(q.getExplanation());
            result.setTopicName(q.getTopic().getName());
            results.add(result);
        }

        // Mark session as finished.
        session.setStatus(SessionStatus.FINISHED);
        session.setFinishedAt(LocalDateTime.now());
        session.setScore(correct);
        sessionRepo.save(session);

        // Build the top-level result response.
        SessionResultResponse response = new SessionResultResponse();
        response.setSessionId(sessionId);
        response.setScore(correct);
        response.setTotal(session.getTotalQuestions());
        response.setResults(results);
        return response;
    }

    // -----------------------------------------------------------------------
    // Helpers
    // -----------------------------------------------------------------------

    /** Converts a Question to a safe DTO that never reveals the correct answer. */
    private QuestionView toQuestionView(Question q) {
        QuestionView view = new QuestionView();
        view.setId(q.getId());
        view.setText(q.getText());
        view.setOptionA(q.getOptionA());
        view.setOptionB(q.getOptionB());
        view.setOptionC(q.getOptionC());
        view.setOptionD(q.getOptionD());
        view.setDifficulty(q.getDifficulty().name().toLowerCase());
        view.setTopicName(q.getTopic().getName());
        return view;
    }
}
