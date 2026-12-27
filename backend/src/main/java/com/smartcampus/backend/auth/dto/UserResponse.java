package com.smartcampus.backend.auth.dto;

import com.smartcampus.backend.user.Role;
import com.smartcampus.backend.user.User;

public record UserResponse(
        Long id,
        String firstName,
        String lastName,
        String email,
        Role role,
        boolean active) {

    public static UserResponse from(User user) {
        return new UserResponse(
                user.getId(),
                user.getFirstName(),
                user.getLastName(),
                user.getEmail(),
                user.getRole(),
                user.isActive());
    }
}
