package com.smartcampus.backend.booking.policy;

import com.smartcampus.backend.room.RoomType;
import java.time.Duration;
import java.util.Set;

/**
 * Role-dependent booking rules (RG1, RG4, RG5).
 *
 * @param maxActiveBookings maximum number of upcoming confirmed bookings, or null for no limit
 */
public record BookingRules(
        Set<RoomType> allowedTypes,
        Duration maxDuration,
        boolean purposeRequired,
        Integer maxActiveBookings) {

    public boolean allows(RoomType type) {
        return allowedTypes.contains(type);
    }
}
