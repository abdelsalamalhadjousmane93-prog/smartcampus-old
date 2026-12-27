package com.smartcampus.backend.booking.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.Instant;

public record CreateBookingRequest(
        @NotNull Long roomId,
        @NotNull Instant startTime,
        @NotNull Instant endTime,
        @Size(max = 255) String purpose) {
}
