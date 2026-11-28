package com.preppath.preppath.service;

import com.preppath.preppath.dto.TopicStatsResponse;
import com.preppath.preppath.entity.Attempt;
import com.preppath.preppath.entity.SessionStatus;
import com.preppath.preppath.entity.Topic;
import com.preppath.preppath.repository.AttemptRepository;
import com.preppath.preppath.repository.TopicRepository;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Computes per-topic performance statistics from completed test sessions.
 */
@Service
public class StatsService {

    private final TopicRepository topicRepository;
    private final AttemptRepository attemptRepository;

    public StatsService(TopicRepository topicRepository,
                        AttemptRepository attemptRepository) {
        this.topicRepository = topicRepository;
        this.attemptRepository = attemptRepository;
    }

    public List<TopicStatsResponse> getTopicStats() {
        List<Topic> topics = topicRepository.findAll();
        List<Attempt> finishedAttempts = attemptRepository
                .findBySessionStatusWithDetails(SessionStatus.FINISHED);

        Map<Long, Long> attemptedByTopic = new HashMap<>();
        Map<Long, Long> correctByTopic = new HashMap<>();

        for (Attempt attempt : finishedAttempts) {
            // Only answered questions count toward accuracy (skips are not counted as attempted).
            if (attempt.getChosenOption() == null) {
                continue;
            }
            Long topicId = attempt.getQuestion().getTopic().getId();
            attemptedByTopic.merge(topicId, 1L, Long::sum);
            if (Boolean.TRUE.equals(attempt.getCorrect())) {
                correctByTopic.merge(topicId, 1L, Long::sum);
            }
        }

        List<TopicStatsResponse> stats = new ArrayList<>();
        for (Topic topic : topics) {
            long attempted = attemptedByTopic.getOrDefault(topic.getId(), 0L);
            long correct = correctByTopic.getOrDefault(topic.getId(), 0L);
            Double accuracy = null;
            if (attempted > 0) {
                double raw = (correct * 100.0) / attempted;
                accuracy = Math.round(raw * 10.0) / 10.0;
            }
            stats.add(new TopicStatsResponse(
                    topic.getId(),
                    topic.getName(),
                    attempted,
                    correct,
                    accuracy));
        }

        // Put attempted topics first, sorted weakest-to-strongest, followed by unseen topics.
        stats.sort(Comparator
                .comparing((TopicStatsResponse t) -> t.getAccuracy() == null ? 1 : 0)
                .thenComparing(t -> t.getAccuracy() == null ? Double.MAX_VALUE : t.getAccuracy())
                .thenComparing(TopicStatsResponse::getTopicName, String.CASE_INSENSITIVE_ORDER));

        return stats;
    }
}
