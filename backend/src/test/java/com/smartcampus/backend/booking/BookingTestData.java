package com.smartcampus.backend.booking;

import com.smartcampus.backend.config.BookingProperties;
import com.smartcampus.backend.room.Room;
import com.smartcampus.backend.room.RoomType;
import com.smartcampus.backend.user.Role;
import com.smartcampus.backend.user.User;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneId;
import org.springframework.test.util.ReflectionTestUtils;

/** Shared fixtures of the booking tests. "Now" is Monday 21 December 2026, 09:00 in Casablanca (08:00 UTC). */
final class BookingTestData {

    static final ZoneId ZONE = ZoneId.of("Africa/Casablanca");
    static final Instant NOW = Instant.parse("2026-12-21T08:00:00Z");
    static final BookingProperties PROPERTIES =
            new BookingProperties("Africa/Casablanca", "08:00", "20:00", 30, 14, 8, 1);

    private BookingTestData() {
    }

    /** Campus-local date and time to instant. */
    static Instant local(int year, int month, int day, int hour, int minute) {
        return LocalDateTime.of(year, month, day, hour, minute).atZone(ZONE).toInstant();
    }

    static User user(long id, Role role) {
        User user = new User("First" + id, "Last" + id, "user" + id + "@usms.ac.ma", "hash", role);
        ReflectionTestUtils.setField(user, "id", id);
        return user;
    }

    static Room room(long id, RoomType type) {
        Room room = new Room("Room " + id, "Building A", 1, 30, type, "test room");
        ReflectionTestUtils.setField(room, "id", id);
        return room;
    }
}
