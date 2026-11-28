package com.preppath.preppath.repository;

import com.preppath.preppath.entity.Attempt;
import com.preppath.preppath.entity.SessionStatus;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface AttemptRepository extends JpaRepository<Attempt, Long> {

    // All attempts belonging to one session (used for scoring and review).
    List<Attempt> findBySessionId(Long sessionId);

    // Used to block deleting a question while test attempts still reference it.
    long countByQuestionId(Long questionId);

    // Fetch all attempts from finished sessions newest-first, eagerly loading question/topic/session
    // to avoid N+1 queries when computing topic accuracy and adaptive question selection.
    @Query("SELECT a FROM Attempt a "
            + "JOIN FETCH a.question q "
            + "JOIN FETCH q.topic "
            + "JOIN FETCH a.session s "
            + "WHERE s.status = :status "
            + "ORDER BY s.startedAt DESC, a.id DESC")
    List<Attempt> findBySessionStatusWithDetails(@Param("status") SessionStatus status);

    // Fetch attempts (with question and topic) for a batch of sessions to build session history summaries.
    @Query("SELECT a FROM Attempt a "
            + "JOIN FETCH a.question q "
            + "JOIN FETCH q.topic "
            + "WHERE a.session.id IN :sessionIds")
    List<Attempt> findBySessionIdInWithTopic(@Param("sessionIds") List<Long> sessionIds);
}
