package com.preppath.preppath.exception;

/**
 * Thrown when a topic cannot be deleted because related rows still reference it.
 * Controllers map this to HTTP 409 Conflict.
 */
public class TopicInUseException extends RuntimeException {

    public TopicInUseException(String message) {
        super(message);
    }

    public TopicInUseException(String message, Throwable cause) {
        super(message, cause);
    }
}
