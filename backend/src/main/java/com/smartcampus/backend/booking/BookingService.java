package com.smartcampus.backend.booking;

import com.smartcampus.backend.booking.dto.BookingResponse;
import com.smartcampus.backend.booking.dto.CreateBookingRequest;
import com.smartcampus.backend.booking.dto.RecurringBookingRequest;
import com.smartcampus.backend.booking.dto.RecurringBookingResponse;

/** Write side of the bookings: creation, recurring series and cancellation. */
public interface BookingService {

    /**
     * @throws com.smartcampus.backend.common.exception.BookingRuleException when a business rule is violated
     * @throws com.smartcampus.backend.common.exception.BookingConflictException when the slot is already taken
     */
    BookingResponse create(String userEmail, CreateBookingRequest request);

    /**
     * Books the same slot for several consecutive weeks. Occurrences that conflict with an existing booking are
     * skipped and reported; the request fails only when nothing at all can be booked.
     */
    RecurringBookingResponse createRecurring(String userEmail, RecurringBookingRequest request);

    /** The owner (or an administrator) cancels a booking. */
    BookingResponse cancel(String userEmail, Long bookingId);
}
