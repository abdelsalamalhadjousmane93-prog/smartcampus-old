package com.smartcampus.backend.admin.dto;

import com.smartcampus.backend.user.Role;
import jakarta.validation.constraints.NotNull;

public record RoleChangeRequest(@NotNull Role role) {
}
