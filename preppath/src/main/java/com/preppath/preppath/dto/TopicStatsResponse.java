package com.preppath.preppath.dto;

/**
 * Per-topic performance statistics returned by GET /api/stats/topics.
 * accuracy is null when the student has not answered any question in this topic yet,
 * so the UI can distinguish "unseen" from "0% accuracy".
 */
public class TopicStatsResponse {

    private Long topicId;
    private String topicName;
    private long attempted;
    private long correct;
    private Double accuracy;

    public TopicStatsResponse() {
    }

    public TopicStatsResponse(Long topicId, String topicName, long attempted, long correct, Double accuracy) {
        this.topicId = topicId;
        this.topicName = topicName;
        this.attempted = attempted;
        this.correct = correct;
        this.accuracy = accuracy;
    }

    public Long getTopicId() { return topicId; }
    public void setTopicId(Long topicId) { this.topicId = topicId; }

    public String getTopicName() { return topicName; }
    public void setTopicName(String topicName) { this.topicName = topicName; }

    public long getAttempted() { return attempted; }
    public void setAttempted(long attempted) { this.attempted = attempted; }

    public long getCorrect() { return correct; }
    public void setCorrect(long correct) { this.correct = correct; }

    public Double getAccuracy() { return accuracy; }
    public void setAccuracy(Double accuracy) { this.accuracy = accuracy; }
}
