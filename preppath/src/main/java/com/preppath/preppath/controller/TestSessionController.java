package com.preppath.preppath.controller;

import com.preppath.preppath.dto.SessionResultResponse;
import com.preppath.preppath.dto.SessionStartResponse;
import com.preppath.preppath.dto.SessionSummaryResponse;
import com.preppath.preppath.dto.StartSessionRequest;
import com.preppath.preppath.dto.SubmitSessionRequest;
import com.preppath.preppath.exception.NoQuestionsException;
import com.preppath.preppath.exception.SessionAlreadySubmittedException;
import com.preppath.preppath.exception.SessionNotFoundException;
import com.preppath.preppath.service.TestSessionService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

/**
 * REST controller for test sessions.
 *
 * GET  /api/sessions                 – list past test sessions (newest first)
 * POST /api/sessions/start           – start a new session
 * POST /api/sessions/{id}/submit     – submit answers and get a scored result
 */
@RestController
@RequestMapping("/api/sessions")
public class TestSessionController {

    private final TestSessionService service;

    public TestSessionController(TestSessionService service) {
        this.service = service;
    }

    @GetMapping
    public List<SessionSummaryResponse> getSessionHistory() {
        return service.getSessionHistory();
    }

    /**
     * Start a test session.
     * Body example:  { "topicIds": [1, 2], "questionCount": 10 }
     * topicIds can be empty/null to include all topics.
     */
    @PostMapping("/start")
    public ResponseEntity<?> startSession(@RequestBody(required = false) StartSessionRequest req) {
        try {
            SessionStartResponse response = service.startSession(req);
            return ResponseEntity.status(HttpStatus.CREATED).body(response);
        } catch (NoQuestionsException ex) {
            return ResponseEntity.badRequest().body(Map.of("error", ex.getMessage()));
        }
    }

    /**
     * Submit answers for a session and receive a scored result.
     * Body example:  { "answers": [{"questionId": 1, "chosenOption": "B"}, ...] }
     * chosenOption may be null to mark a question as skipped.
     */
    @PostMapping("/{id}/submit")
    public ResponseEntity<?> submitSession(@PathVariable Long id,
                                           @RequestBody(required = false) SubmitSessionRequest req) {
        if (id <= 0) {
            return ResponseEntity.badRequest().body(Map.of("error", "Session ID must be positive."));
        }

        try {
            SessionResultResponse response = service.submitSession(id, req);
            return ResponseEntity.ok(response);
        } catch (SessionNotFoundException ex) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", ex.getMessage()));
        } catch (SessionAlreadySubmittedException ex) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("error", ex.getMessage()));
        }
    }
}
