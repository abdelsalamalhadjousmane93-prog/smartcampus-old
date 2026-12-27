package com.smartcampus.backend.booking.policy;

import com.smartcampus.backend.room.RoomType;
import com.smartcampus.backend.user.Role;
import java.time.Duration;
import java.util.EnumSet;
import org.springframework.stereotype.Component;

/** Students: study rooms and labs, 2 hours maximum, at most 3 upcoming bookings. */
@Component
public class StudentBookingPolicy implements BookingPolicy {

    private static final BookingRules RULES = new BookingRules(
            EnumSet.of(RoomType.STUDY_ROOM, RoomType.LAB), Duration.ofHours(2), false, 3);

    @Override
    public Role role() {
        return Role.STUDENT;
    }

    @Override
    public BookingRules rules() {
        return RULES;
    }
}
