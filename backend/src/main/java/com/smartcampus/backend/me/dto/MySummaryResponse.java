package com.smartcampus.backend.me.dto;

import com.smartcampus.backend.booking.dto.BookingResponse;
import com.smartcampus.backend.room.RoomType;
import com.smartcampus.backend.user.Role;
import java.util.List;

/**
 * Personal dashboard figures. {@code maxActiveBookings} and {@code remainingBookings} are null when the role has no
 * limit on upcoming bookings.
 */
public record MySummaryResponse(
        Role role,
        int upcomingBookings,
        Integer maxActiveBookings,
        Integer remainingBookings,
        List<BookingResponse> nextBookings,
        int bookingsThisMonth,
        double hoursThisMonth,
        Rules rules) {

    /** The booking rules that apply to the user, so the interface never hard-codes them. */
    public record Rules(
            List<RoomType> allowedTypes,
            int minDurationMinutes,
            int maxDurationMinutes,
            String opensAt,
            String closesAt,
            int maxAdvanceDays,
            int cancelDeadlineHours) {
    }
}
