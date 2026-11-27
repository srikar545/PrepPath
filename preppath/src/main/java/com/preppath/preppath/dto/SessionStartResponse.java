package com.preppath.preppath.dto;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Returned by POST /api/sessions/start.
 * Contains the session ID (needed for the submit call) and the question list.
 */
public class SessionStartResponse {

    private Long sessionId;
    private LocalDateTime startedAt;
    private List<QuestionView> questions;

    public SessionStartResponse() {
    }

    public Long getSessionId() { return sessionId; }
    public void setSessionId(Long sessionId) { this.sessionId = sessionId; }

    public LocalDateTime getStartedAt() { return startedAt; }
    public void setStartedAt(LocalDateTime startedAt) { this.startedAt = startedAt; }

    public List<QuestionView> getQuestions() { return questions; }
    public void setQuestions(List<QuestionView> questions) { this.questions = questions; }
}
