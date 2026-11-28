package com.preppath.preppath.exception;

/**
 * Thrown when a question cannot be deleted because test attempts still reference it.
 * Controllers map this to HTTP 409 Conflict.
 */
public class QuestionInUseException extends RuntimeException {

    public QuestionInUseException(String message) {
        super(message);
    }

    public QuestionInUseException(String message, Throwable cause) {
        super(message, cause);
    }
}
