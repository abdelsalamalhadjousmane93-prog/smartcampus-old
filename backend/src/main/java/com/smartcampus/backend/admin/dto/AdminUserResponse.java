package com.smartcampus.backend.admin.dto;

import com.smartcampus.backend.user.Role;
import com.smartcampus.backend.user.User;
import java.time.Instant;

public record AdminUserResponse(
        Long id,
        String firstName,
        String lastName,
        String email,
        Role role,
        boolean active,
        boolean locked,
        int failedAttempts,
        Instant createdAt) {

    public static AdminUserResponse from(User user, Instant now) {
        return new AdminUserResponse(user.getId(), user.getFirstName(), user.getLastName(), user.getEmail(),
                user.getRole(), user.isActive(), user.isLockedAt(now), user.getFailedAttempts(), user.getCreatedAt());
    }
}
