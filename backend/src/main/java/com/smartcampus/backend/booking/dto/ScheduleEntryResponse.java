package com.smartcampus.backend.booking.dto;

import com.smartcampus.backend.booking.Booking;
import java.time.Instant;

/** A booking of the weekly schedule. Booker details are exposed to staff and administrators only. */
public record ScheduleEntryResponse(
        Long id,
        Instant startTime,
        Instant endTime,
        String purpose,
        String bookerName,
        String bookerEmail,
        boolean mine) {

    public static ScheduleEntryResponse from(Booking booking, String requesterEmail) {
        return new ScheduleEntryResponse(
                booking.getId(),
                booking.getStartTime(),
                booking.getEndTime(),
                booking.getPurpose(),
                booking.getUser().getFirstName() + " " + booking.getUser().getLastName(),
                booking.getUser().getEmail(),
                booking.getUser().getEmail().equalsIgnoreCase(requesterEmail));
    }
}
