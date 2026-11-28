package com.preppath.preppath.controller;

import com.preppath.preppath.dto.TopicStatsResponse;
import com.preppath.preppath.service.StatsService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * REST controller for performance analytics.
 *
 * GET /api/stats/topics – per-topic attempted, correct, and accuracy percentage
 */
@RestController
@RequestMapping("/api/stats")
public class StatsController {

    private final StatsService statsService;

    public StatsController(StatsService statsService) {
        this.statsService = statsService;
    }

    @GetMapping("/topics")
    public List<TopicStatsResponse> getTopicStats() {
        return statsService.getTopicStats();
    }
}
