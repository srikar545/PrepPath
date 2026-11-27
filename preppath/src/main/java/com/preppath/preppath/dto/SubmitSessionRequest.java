package com.preppath.preppath.dto;

import java.util.List;

/**
 * Request body for POST /api/sessions/{id}/submit.
 * Each AnswerItem pairs a question with what the student chose.
 */
public class SubmitSessionRequest {

    private List<AnswerItem> answers;

    public SubmitSessionRequest() {
    }

    public List<AnswerItem> getAnswers() { return answers; }
    public void setAnswers(List<AnswerItem> answers) { this.answers = answers; }

    /**
     * One question-answer pair from the student.
     * chosenOption may be null if the student skipped the question.
     */
    public static class AnswerItem {
        private Long questionId;
        private String chosenOption; // A/B/C/D or null

        public AnswerItem() {
        }

        public Long getQuestionId() { return questionId; }
        public void setQuestionId(Long questionId) { this.questionId = questionId; }

        public String getChosenOption() { return chosenOption; }
        public void setChosenOption(String chosenOption) { this.chosenOption = chosenOption; }
    }
}
