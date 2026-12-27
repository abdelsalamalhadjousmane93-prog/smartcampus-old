package com.smartcampus.backend.booking;

import com.smartcampus.backend.room.Room;
import com.smartcampus.backend.user.User;
import java.time.Instant;

/**
 * A booking about to be created, submitted to the {@link BookingValidator}.
 *
 * @param skipHorizon true for the occurrences of a recurring series that follow the first one: only the first
 *                    occurrence is limited by the "days in advance" rule
 */
public record BookingCandidate(
        User user,
        Room room,
        Instant start,
        Instant end,
        String purpose,
        boolean skipHorizon) {
}
