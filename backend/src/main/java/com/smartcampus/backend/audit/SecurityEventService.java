package com.smartcampus.backend.audit;

/** Records security-relevant events (failed logins, lockouts). */
public interface SecurityEventService {

    void record(SecurityEventType type, String userEmail, String message);
}
