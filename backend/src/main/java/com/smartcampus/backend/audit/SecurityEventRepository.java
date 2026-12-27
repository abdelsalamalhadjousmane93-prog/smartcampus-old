package com.smartcampus.backend.audit;

import java.time.Instant;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface SecurityEventRepository
        extends JpaRepository<SecurityEvent, Long>, JpaSpecificationExecutor<SecurityEvent> {

    Page<SecurityEvent> findAllByOrderByCreatedAtDesc(Pageable pageable);

    long countByTypeAndCreatedAtGreaterThanEqual(SecurityEventType type, Instant since);
}
