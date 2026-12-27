package com.smartcampus.backend.booking.policy;

import com.smartcampus.backend.room.RoomType;
import com.smartcampus.backend.user.Role;
import java.time.Duration;
import java.util.EnumSet;
import org.springframework.stereotype.Component;

/** Staff: every room type, 4 hours maximum, a purpose (course title) is mandatory, no cap on bookings. */
@Component
public class StaffBookingPolicy implements BookingPolicy {

    private static final BookingRules RULES = new BookingRules(
            EnumSet.allOf(RoomType.class), Duration.ofHours(4), true, null);

    @Override
    public Role role() {
        return Role.STAFF;
    }

    @Override
    public BookingRules rules() {
        return RULES;
    }
}
