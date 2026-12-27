package com.smartcampus.backend.admin.dto;

import com.smartcampus.backend.admin.AdminAction;
import com.smartcampus.backend.admin.AdminAuditLog;
import java.time.Instant;

public record AuditLogResponse(
        Long id, String adminEmail, AdminAction action, String targetType, String targetId, String details,
        Instant createdAt) {

    public static AuditLogResponse from(AdminAuditLog log) {
        return new AuditLogResponse(log.getId(), log.getAdminEmail(), log.getAction(), log.getTargetType(),
                log.getTargetId(), log.getDetails(), log.getCreatedAt());
    }
}
