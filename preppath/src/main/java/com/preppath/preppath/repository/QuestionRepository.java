package com.preppath.preppath.repository;

import com.preppath.preppath.entity.Question;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface QuestionRepository extends JpaRepository<Question, Long> {

    List<Question> findByTopicId(Long topicId);

    // Fetch all questions belonging to any of the supplied topic IDs.
    // Used by TestSessionService to build a multi-topic question pool.
    List<Question> findByTopicIdIn(List<Long> topicIds);

    // Used to block deleting a topic while questions still reference it.
    long countByTopicId(Long topicId);
}
