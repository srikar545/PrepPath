package com.preppath.preppath.dto;

import java.util.List;

/**
 * Returned by POST /api/sessions/{id}/submit.
 * Includes the overall score and a per-question review with the correct answer and explanation.
 */
public class SessionResultResponse {

    private Long sessionId;
    private int score;          // number of correct answers
    private int total;          // total questions
    private List<AttemptResult> results;

    public SessionResultResponse() {
    }

    public Long getSessionId() { return sessionId; }
    public void setSessionId(Long sessionId) { this.sessionId = sessionId; }

    public int getScore() { return score; }
    public void setScore(int score) { this.score = score; }

    public int getTotal() { return total; }
    public void setTotal(int total) { this.total = total; }

    public List<AttemptResult> getResults() { return results; }
    public void setResults(List<AttemptResult> results) { this.results = results; }

    /**
     * Review data for one question shown on the result screen.
     * Now that the session is over it is safe to reveal correctOption and explanation.
     */
    public static class AttemptResult {
        private Long questionId;
        private String questionText;
        private String optionA;
        private String optionB;
        private String optionC;
        private String optionD;
        private String chosenOption;   // what the student picked (null if skipped)
        private String correctOption;  // the right answer – only revealed after submission
        private boolean correct;
        private String explanation;
        private String topicName;

        public AttemptResult() {
        }

        public Long getQuestionId() { return questionId; }
        public void setQuestionId(Long questionId) { this.questionId = questionId; }

        public String getQuestionText() { return questionText; }
        public void setQuestionText(String questionText) { this.questionText = questionText; }

        public String getOptionA() { return optionA; }
        public void setOptionA(String optionA) { this.optionA = optionA; }

        public String getOptionB() { return optionB; }
        public void setOptionB(String optionB) { this.optionB = optionB; }

        public String getOptionC() { return optionC; }
        public void setOptionC(String optionC) { this.optionC = optionC; }

        public String getOptionD() { return optionD; }
        public void setOptionD(String optionD) { this.optionD = optionD; }

        public String getChosenOption() { return chosenOption; }
        public void setChosenOption(String chosenOption) { this.chosenOption = chosenOption; }

        public String getCorrectOption() { return correctOption; }
        public void setCorrectOption(String correctOption) { this.correctOption = correctOption; }

        public boolean isCorrect() { return correct; }
        public void setCorrect(boolean correct) { this.correct = correct; }

        public String getExplanation() { return explanation; }
        public void setExplanation(String explanation) { this.explanation = explanation; }

        public String getTopicName() { return topicName; }
        public void setTopicName(String topicName) { this.topicName = topicName; }
    }
}
