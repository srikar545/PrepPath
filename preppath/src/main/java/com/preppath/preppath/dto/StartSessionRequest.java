package com.preppath.preppath.dto;

import java.util.List;

/**
 * Request body for POST /api/sessions/start.
 * topicIds – which topics to draw questions from (empty = all topics).
 * questionCount – how many questions to include (defaults to the configured value).
 */
public class StartSessionRequest {

    private List<Long> topicIds;
    private Integer questionCount; // optional; null means use the server default

    public StartSessionRequest() {
    }

    public List<Long> getTopicIds() { return topicIds; }
    public void setTopicIds(List<Long> topicIds) { this.topicIds = topicIds; }

    public Integer getQuestionCount() { return questionCount; }
    public void setQuestionCount(Integer questionCount) { this.questionCount = questionCount; }
}
