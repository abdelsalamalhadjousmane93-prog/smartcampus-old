package com.smartcampus.backend.admin;

import com.smartcampus.backend.config.BookingProperties;
import com.smartcampus.backend.config.CampusTime;
import com.smartcampus.backend.room.Room;
import com.smartcampus.backend.room.RoomType;
import com.smartcampus.backend.user.Role;
import com.smartcampus.backend.user.User;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.ZoneOffset;
import org.springframework.test.util.ReflectionTestUtils;

/** Fixtures of the admin tests. "Now" is Monday 21 December 2026, 09:00 in Casablanca. */
final class AdminTestData {

    static final ZoneId ZONE = ZoneId.of("Africa/Casablanca");
    static final Instant NOW = Instant.parse("2026-12-21T08:00:00Z");
    static final BookingProperties PROPERTIES =
            new BookingProperties("Africa/Casablanca", "08:00", "20:00", 30, 14, 8, 1);
    static final String ADMIN_EMAIL = "admin@usms.ac.ma";

    private AdminTestData() {
    }

    static CampusTime campusTime() {
        return new CampusTime(Clock.fixed(NOW, ZoneOffset.UTC), PROPERTIES);
    }

    static Instant local(int day, int hour, int minute) {
        return LocalDateTime.of(2026, 12, day, hour, minute).atZone(ZONE).toInstant();
    }

    static User user(long id, Role role) {
        User user = new User("First" + id, "Last" + id, "user" + id + "@usms.ac.ma", "hash", role);
        ReflectionTestUtils.setField(user, "id", id);
        return user;
    }

    static Room room(long id, String building, RoomType type) {
        Room room = new Room("Room " + id, building, 1, 30, type, null);
        ReflectionTestUtils.setField(room, "id", id);
        return room;
    }
}
