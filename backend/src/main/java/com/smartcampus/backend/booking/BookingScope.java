package com.smartcampus.backend.booking;

/** Split of "my bookings": what is still ahead (confirmed, not finished) versus history (finished or cancelled). */
public enum BookingScope {
    UPCOMING,
    PAST
}
