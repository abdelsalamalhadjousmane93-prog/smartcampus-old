package com.smartcampus.backend.booking.dto;

import java.time.Instant;

/** An occurrence of a recurring series that could not be booked (the room is already taken). */
public record SkippedOccurrence(Instant startTime, Instant endTime, String reason) {
}
