package com.preppath.preppath.exception;

/**
 * Thrown when a test session with the requested ID does not exist.
 * Controllers map this to HTTP 404 Not Found.
 */
public class SessionNotFoundException extends RuntimeException {

    public SessionNotFoundException(String message) {
        super(message);
    }
}
