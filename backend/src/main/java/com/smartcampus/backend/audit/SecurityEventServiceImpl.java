package com.smartcampus.backend.audit;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class SecurityEventServiceImpl implements SecurityEventService {

    private static final Logger log = LoggerFactory.getLogger(SecurityEventServiceImpl.class);

    private final SecurityEventRepository repository;

    public SecurityEventServiceImpl(SecurityEventRepository repository) {
        this.repository = repository;
    }

    @Override
    @Transactional
    public void record(SecurityEventType type, String userEmail, String message) {
        log.warn("SECURITY {} email={} {}", type, userEmail, message);
        repository.save(new SecurityEvent(userEmail, type, message));
    }
}
