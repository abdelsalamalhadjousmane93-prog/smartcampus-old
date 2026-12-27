package com.smartcampus.backend.admin.dto;

import com.smartcampus.backend.audit.SecurityEvent;
import com.smartcampus.backend.audit.SecurityEventType;
import java.time.Instant;

public record SecurityEventResponse(Long id, String userEmail, SecurityEventType type, String message, Instant createdAt) {

    public static SecurityEventResponse from(SecurityEvent event) {
        return new SecurityEventResponse(event.getId(), event.getUserEmail(), event.getType(), event.getMessage(),
                event.getCreatedAt());
    }
}
