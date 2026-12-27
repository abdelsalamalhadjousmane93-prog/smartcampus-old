package com.smartcampus.backend.me;

import com.smartcampus.backend.booking.Booking;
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

final class MeTestData {

    static final ZoneId ZONE = ZoneId.of("Africa/Casablanca");
    static final Instant NOW = Instant.parse("2026-12-21T08:00:00Z");
    static final BookingProperties PROPERTIES = new BookingProperties("Africa/Casablanca", "08:00", "20:00", 30, 14, 8, 1);

    private MeTestData() {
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

    static Room room(long id, String name, RoomType type) {
        Room room = new Room(name, "Building A", 1, 10, type, null);
        ReflectionTestUtils.setField(room, "id", id);
        return room;
    }

    static Booking booking(long id, Room room, User user, Instant start, Instant end, String purpose) {
        Booking booking = new Booking(room, user, start, end, purpose);
        ReflectionTestUtils.setField(booking, "id", id);
        return booking;
    }
}
