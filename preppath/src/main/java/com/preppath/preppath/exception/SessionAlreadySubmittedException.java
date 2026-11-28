package com.preppath.preppath.exception;

/**
 * Thrown when attempting to submit a test session that is already finished.
 * Controllers map this to HTTP 409 Conflict.
 */
public class SessionAlreadySubmittedException extends RuntimeException {

    public SessionAlreadySubmittedException(String message) {
        super(message);
    }
}
