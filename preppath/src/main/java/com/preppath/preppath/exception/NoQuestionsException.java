package com.preppath.preppath.exception;

/**
 * Thrown when starting a test session finds no matching questions in the database.
 * Controllers map this to HTTP 400 Bad Request.
 */
public class NoQuestionsException extends RuntimeException {

    public NoQuestionsException(String message) {
        super(message);
    }
}
