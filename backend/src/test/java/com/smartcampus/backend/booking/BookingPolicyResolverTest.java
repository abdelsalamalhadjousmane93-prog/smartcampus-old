package com.smartcampus.backend.booking;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.smartcampus.backend.booking.policy.AdminBookingPolicy;
import com.smartcampus.backend.booking.policy.BookingPolicyResolver;
import com.smartcampus.backend.booking.policy.BookingRules;
import com.smartcampus.backend.booking.policy.StaffBookingPolicy;
import com.smartcampus.backend.booking.policy.StudentBookingPolicy;
import com.smartcampus.backend.room.RoomType;
import com.smartcampus.backend.user.Role;
import java.time.Duration;
import java.util.List;
import org.junit.jupiter.api.Test;

class BookingPolicyResolverTest {

    private final BookingPolicyResolver resolver = new BookingPolicyResolver(
            List.of(new StudentBookingPolicy(), new StaffBookingPolicy(), new AdminBookingPolicy()));

    @Test
    void studentsAreLimitedToStudyRoomsAndLabs() {
        BookingRules rules = resolver.rulesFor(Role.STUDENT);

        assertTrue(rules.allows(RoomType.STUDY_ROOM));
        assertTrue(rules.allows(RoomType.LAB));
        assertFalse(rules.allows(RoomType.CLASSROOM));
        assertFalse(rules.allows(RoomType.AMPHITHEATER));
        assertEquals(Duration.ofHours(2), rules.maxDuration());
        assertEquals(3, rules.maxActiveBookings());
    }

    @Test
    void staffCanBookEveryRoomTypeForFourHoursWithAPurpose() {
        BookingRules rules = resolver.rulesFor(Role.STAFF);

        for (RoomType type : RoomType.values()) {
            assertTrue(rules.allows(type));
        }
        assertEquals(Duration.ofHours(4), rules.maxDuration());
        assertTrue(rules.purposeRequired());
        assertNull(rules.maxActiveBookings());
    }

    @Test
    void aRoleWithoutPolicyIsAProgrammingError() {
        BookingPolicyResolver incomplete = new BookingPolicyResolver(List.of(new StudentBookingPolicy()));
        assertThrows(IllegalStateException.class, () -> incomplete.rulesFor(Role.ADMIN));
    }
}
