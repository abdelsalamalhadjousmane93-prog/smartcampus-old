package com.smartcampus.backend.admin.dto;

import com.smartcampus.backend.booking.Booking;
import com.smartcampus.backend.booking.BookingStatus;
import com.smartcampus.backend.user.Role;
import java.time.Instant;

public record AdminBookingResponse(
        Long id,
        Long roomId,
        String roomName,
        String building,
        Long userId,
        String bookerName,
        String bookerEmail,
        Role bookerRole,
        Instant startTime,
        Instant endTime,
        String purpose,
        BookingStatus status,
        String cancelReason,
        Instant createdAt) {

    public static AdminBookingResponse from(Booking b) {
        return new AdminBookingResponse(b.getId(), b.getRoom().getId(), b.getRoom().getName(),
                b.getRoom().getBuilding(), b.getUser().getId(),
                b.getUser().getFirstName() + " " + b.getUser().getLastName(), b.getUser().getEmail(),
                b.getUser().getRole(), b.getStartTime(), b.getEndTime(), b.getPurpose(), b.getStatus(),
                b.getCancelReason(), b.getCreatedAt());
    }
}
