package com.preppath.preppath.repository;

import com.preppath.preppath.entity.TestSession;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TestSessionRepository extends JpaRepository<TestSession, Long> {

    // Used by the stats/dashboard endpoint to count sessions per user (phase 5).
    List<TestSession> findAllByOrderByStartedAtDesc();
}
