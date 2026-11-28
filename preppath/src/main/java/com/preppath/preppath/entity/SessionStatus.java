package com.preppath.preppath.entity;

/**
 * Lifecycle of a test session.
 * ACTIVE  – questions have been issued but the student hasn't submitted yet.
 * FINISHED – the student submitted answers; session is scored and closed.
 */
public enum SessionStatus {
    ACTIVE,
    FINISHED
}
