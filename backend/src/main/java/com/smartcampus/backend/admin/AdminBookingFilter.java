package com.smartcampus.backend.admin;

import com.smartcampus.backend.booking.BookingStatus;
import java.time.LocalDate;

/** Filters of the supervision list; {@code from}/{@code to} are inclusive campus-local days. */
public record AdminBookingFilter(Long roomId, Long userId, String q, BookingStatus status, LocalDate from,
                                 LocalDate to) {
}
