package com.smartcampus.backend.admin.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record AdminCancelRequest(@NotBlank @Size(max = 500) String reason) {
}
