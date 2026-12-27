package com.smartcampus.backend.admin;

/** Records who did what in the administration space. */
public interface AdminAuditService {

    void record(String adminEmail, AdminAction action, String targetType, Object targetId, String details);
}
