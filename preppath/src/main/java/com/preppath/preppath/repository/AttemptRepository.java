package com.preppath.preppath.repository;

import com.preppath.preppath.entity.Attempt;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AttemptRepository extends JpaRepository<Attempt, Long> {

    // All attempts belonging to one session (used for scoring and review).
    List<Attempt> findBySessionId(Long sessionId);

    // Used to block deleting a question while test attempts still reference it.
    long countByQuestionId(Long questionId);
}
