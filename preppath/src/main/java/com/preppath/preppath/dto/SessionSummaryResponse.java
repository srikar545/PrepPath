package com.preppath.preppath.dto;

import com.preppath.preppath.entity.SessionStatus;
import java.time.LocalDateTime;
import java.util.List;

/**
 * Summary of a past or active test session returned by GET /api/sessions.
 */
public class SessionSummaryResponse {

    private Long sessionId;
    private LocalDateTime startedAt;
    private LocalDateTime finishedAt;
    private SessionStatus status;
    private int totalQuestions;
    private Integer score;
    private Double accuracy;
    private List<String> topics;

    public SessionSummaryResponse() {
    }

    public Long getSessionId() { return sessionId; }
    public void setSessionId(Long sessionId) { this.sessionId = sessionId; }

    public LocalDateTime getStartedAt() { return startedAt; }
    public void setStartedAt(LocalDateTime startedAt) { this.startedAt = startedAt; }

    public LocalDateTime getFinishedAt() { return finishedAt; }
    public void setFinishedAt(LocalDateTime finishedAt) { this.finishedAt = finishedAt; }

    public SessionStatus getStatus() { return status; }
    public void setStatus(SessionStatus status) { this.status = status; }

    public int getTotalQuestions() { return totalQuestions; }
    public void setTotalQuestions(int totalQuestions) { this.totalQuestions = totalQuestions; }

    public Integer getScore() { return score; }
    public void setScore(Integer score) { this.score = score; }

    public Double getAccuracy() { return accuracy; }
    public void setAccuracy(Double accuracy) { this.accuracy = accuracy; }

    public List<String> getTopics() { return topics; }
    public void setTopics(List<String> topics) { this.topics = topics; }
}
