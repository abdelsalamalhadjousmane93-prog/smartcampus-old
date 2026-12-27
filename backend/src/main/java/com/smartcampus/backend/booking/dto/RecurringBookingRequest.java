package com.smartcampus.backend.booking.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.Instant;

/** First occurrence of a weekly series; the same slot is repeated for {@code weeks} consecutive weeks. */
public record RecurringBookingRequest(
        @NotNull Long roomId,
        @NotNull Instant startTime,
        @NotNull Instant endTime,
        @Size(max = 255) String purpose,
        @NotNull @Min(1) @Max(8) Integer weeks) {
}
