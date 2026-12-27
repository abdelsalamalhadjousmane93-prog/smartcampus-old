package com.smartcampus.backend.booking;

import java.time.LocalDate;

/** Optional filters of "my bookings". {@code from} and {@code to} are campus-local days (inclusive). */
public record BookingFilter(BookingStatus status, Long roomId, LocalDate from, LocalDate to) {
}
