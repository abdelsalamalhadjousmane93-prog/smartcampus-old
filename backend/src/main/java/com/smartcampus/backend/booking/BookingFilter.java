package com.smartcampus.backend.booking;

import java.time.LocalDate;

/**
 * Optional filters of "my bookings". {@code from} and {@code to} are campus-local days (inclusive).
 * {@code scope} restricts the list to upcoming or past bookings and also decides the sort order
 * (upcoming: soonest first, otherwise most recent first).
 */
public record BookingFilter(BookingStatus status, Long roomId, LocalDate from, LocalDate to, BookingScope scope) {

    public BookingFilter(BookingStatus status, Long roomId, LocalDate from, LocalDate to) {
        this(status, roomId, from, to, null);
    }
}
