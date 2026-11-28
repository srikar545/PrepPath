package com.preppath.preppath.service;

import com.preppath.preppath.entity.Attempt;
import com.preppath.preppath.entity.Question;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Random;
import java.util.Set;

/**
 * Selects questions for a mock test adaptively based on the student's past attempts.
 *
 * Algorithm overview:
 * 1. Compute per-topic accuracy (correct / answered) across all finished attempts.
 *    Skipped questions (chosenOption == null) are excluded from the denominator so
 *    skips don't distort topic mastery, though we still treat 0 answered as "unseen".
 * 2. Assign each topic a selection weight:
 *      - Weak topic (accuracy < 60%):      weight = 3 (prioritized for extra practice)
 *      - Unseen (0 answered) or 60%–79%:   weight = 2 (fair share for new/developing topics)
 *      - Strong topic (accuracy >= 80%):   weight = 1 (maintenance review only)
 * 3. Identify questions answered correctly in the last 3 finished sessions so we can
 *    avoid repeating them right away. (If the student later got the same question wrong,
 *    only their most recent attempt counts.)
 * 4. Partition each topic's shuffled questions into "fresh" (not recently answered
 *    correctly) and "recentlyCorrect" fallback queues.
 * 5. Draw up to `count` questions by picking a topic proportionally to its weight:
 *      - Pass 1 draws from topics that still have fresh questions.
 *      - Pass 2 (only if fewer than `count` fresh questions exist in the pool) draws
 *        from recentlyCorrect questions so the test still meets the requested size.
 */
@Component
public class AdaptiveQuestionSelector {

    private static final double WEAK_ACCURACY_THRESHOLD = 0.60;
    private static final double STRONG_ACCURACY_THRESHOLD = 0.80;
    private static final int RECENT_SESSION_COOLDOWN = 3;

    private final Random random = new Random();

    public List<Question> selectQuestions(List<Question> pool,
                                          List<Attempt> finishedAttemptsNewestFirst,
                                          int count) {
        if (pool == null || pool.isEmpty() || count <= 0) {
            return Collections.emptyList();
        }

        int targetCount = Math.min(count, pool.size());

        // 1. Aggregate answered & correct counts per topic from all finished attempts.
        Map<Long, Integer> answeredByTopic = new HashMap<>();
        Map<Long, Integer> correctByTopic = new HashMap<>();

        // 2. Track the most recent outcome per question within the last N finished sessions.
        Set<Long> recentSessionIds = new LinkedHashSet<>();
        Map<Long, Boolean> latestOutcomeInCooldown = new HashMap<>();

        for (Attempt attempt : finishedAttemptsNewestFirst) {
            Long topicId = attempt.getQuestion().getTopic().getId();

            if (attempt.getChosenOption() != null) {
                answeredByTopic.merge(topicId, 1, Integer::sum);
                if (Boolean.TRUE.equals(attempt.getCorrect())) {
                    correctByTopic.merge(topicId, 1, Integer::sum);
                }
            }

            Long sessionId = attempt.getSession().getId();
            if (recentSessionIds.size() < RECENT_SESSION_COOLDOWN || recentSessionIds.contains(sessionId)) {
                recentSessionIds.add(sessionId);
                // Because attempts are ordered newest-first, putIfAbsent captures the latest outcome.
                Long questionId = attempt.getQuestion().getId();
                latestOutcomeInCooldown.putIfAbsent(questionId, Boolean.TRUE.equals(attempt.getCorrect()));
            }
        }

        Set<Long> recentlyCorrectIds = new HashSet<>();
        for (Map.Entry<Long, Boolean> entry : latestOutcomeInCooldown.entrySet()) {
            if (Boolean.TRUE.equals(entry.getValue())) {
                recentlyCorrectIds.add(entry.getKey());
            }
        }

        // 3. Group pool questions by topic and split into fresh vs recentlyCorrect queues.
        Map<Long, List<Question>> freshByTopic = new HashMap<>();
        Map<Long, List<Question>> cooldownByTopic = new HashMap<>();
        Map<Long, Integer> weightByTopic = new HashMap<>();

        List<Question> shuffledPool = new ArrayList<>(pool);
        Collections.shuffle(shuffledPool, random);

        for (Question question : shuffledPool) {
            Long topicId = question.getTopic().getId();
            weightByTopic.computeIfAbsent(topicId,
                    id -> computeTopicWeight(answeredByTopic.getOrDefault(id, 0),
                            correctByTopic.getOrDefault(id, 0)));

            if (recentlyCorrectIds.contains(question.getId())) {
                cooldownByTopic.computeIfAbsent(topicId, id -> new ArrayList<>()).add(question);
            } else {
                freshByTopic.computeIfAbsent(topicId, id -> new ArrayList<>()).add(question);
            }
        }

        // 4. Pass 1: weighted selection across topics with fresh (non-recently-correct) questions.
        List<Question> selected = new ArrayList<>(targetCount);
        drawWeighted(freshByTopic, weightByTopic, targetCount, selected);

        // 5. Pass 2: if fresh questions are exhausted, top up from cooldown questions.
        if (selected.size() < targetCount) {
            drawWeighted(cooldownByTopic, weightByTopic, targetCount, selected);
        }

        return selected;
    }

    private int computeTopicWeight(int answered, int correct) {
        if (answered == 0) {
            // Unseen topics get a fair share so the student explores new subjects.
            return 2;
        }
        double accuracy = (double) correct / answered;
        if (accuracy < WEAK_ACCURACY_THRESHOLD) {
            return 3; // Weak topic: highest selection weight
        }
        if (accuracy < STRONG_ACCURACY_THRESHOLD) {
            return 2; // Developing topic
        }
        return 1; // Strong topic: occasional review only
    }

    private void drawWeighted(Map<Long, List<Question>> queuesByTopic,
                              Map<Long, Integer> weightByTopic,
                              int targetCount,
                              List<Question> selected) {
        while (selected.size() < targetCount) {
            int totalWeight = 0;
            List<Long> availableTopics = new ArrayList<>();

            for (Map.Entry<Long, List<Question>> entry : queuesByTopic.entrySet()) {
                if (!entry.getValue().isEmpty()) {
                    availableTopics.add(entry.getKey());
                    totalWeight += weightByTopic.getOrDefault(entry.getKey(), 1);
                }
            }

            if (availableTopics.isEmpty()) {
                return;
            }

            // Roulette-wheel pick: higher-weight topics are proportionally more likely to be chosen.
            int roll = random.nextInt(totalWeight);
            int running = 0;
            Long chosenTopicId = availableTopics.get(0);
            for (Long topicId : availableTopics) {
                running += weightByTopic.getOrDefault(topicId, 1);
                if (roll < running) {
                    chosenTopicId = topicId;
                    break;
                }
            }

            List<Question> topicQueue = queuesByTopic.get(chosenTopicId);
            selected.add(topicQueue.remove(topicQueue.size() - 1));
        }
    }
}
