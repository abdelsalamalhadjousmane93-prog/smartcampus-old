package com.smartcampus.backend.booking.dto;

import java.time.Instant;

/** An occupied interval. Never contains personal data. */
public record BusySlot(Instant startTime, Instant endTime) {
}
