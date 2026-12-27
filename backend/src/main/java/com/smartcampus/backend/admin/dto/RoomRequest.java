package com.smartcampus.backend.admin.dto;

import com.smartcampus.backend.room.RoomType;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.Set;

public record RoomRequest(
        @NotBlank @Size(max = 100) String name,
        @NotBlank @Size(max = 100) String building,
        @Min(-3) @Max(30) int floor,
        @Min(1) @Max(1000) int capacity,
        @NotNull RoomType type,
        @Size(max = 1000) String description,
        Set<Long> equipmentIds) {
}
