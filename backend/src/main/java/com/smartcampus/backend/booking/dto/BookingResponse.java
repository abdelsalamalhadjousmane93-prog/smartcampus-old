package com.smartcampus.backend.booking.dto;

import com.smartcampus.backend.booking.Booking;
import com.smartcampus.backend.booking.BookingStatus;
import java.time.Instant;
import java.util.UUID;

public record BookingResponse(
        Long id,
        Long roomId,
        String roomName,
        String building,
        Long userId,
        String bookerName,
        Instant startTime,
        Instant endTime,
        String purpose,
        BookingStatus status,
        String cancelReason,
        UUID seriesId,
        Instant createdAt) {

    public static BookingResponse from(Booking booking) {
        return new BookingResponse(
                booking.getId(),
                booking.getRoom().getId(),
                booking.getRoom().getName(),
                booking.getRoom().getBuilding(),
                booking.getUser().getId(),
                booking.getUser().getFirstName() + " " + booking.getUser().getLastName(),
                booking.getStartTime(),
                booking.getEndTime(),
                booking.getPurpose(),
                booking.getStatus(),
                booking.getCancelReason(),
                booking.getSeriesId(),
                booking.getCreatedAt());
    }
}
