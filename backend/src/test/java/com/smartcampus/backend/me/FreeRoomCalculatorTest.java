package com.smartcampus.backend.me;

import static com.smartcampus.backend.me.MeTestData.booking;
import static com.smartcampus.backend.me.MeTestData.local;
import static com.smartcampus.backend.me.MeTestData.room;
import static com.smartcampus.backend.me.MeTestData.user;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.smartcampus.backend.me.dto.FreeRoomsResponse.FreeRoom;
import com.smartcampus.backend.room.Room;
import com.smartcampus.backend.room.RoomType;
import com.smartcampus.backend.user.Role;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import org.junit.jupiter.api.Test;

class FreeRoomCalculatorTest {

    private final Instant now = local(21, 9, 0);
    private final Instant closing = local(21, 20, 0);
    private final Room a = room(1L, "A", RoomType.STUDY_ROOM);
    private final Room b = room(2L, "B", RoomType.LAB);
    private final Room c = room(3L, "C", RoomType.LAB);

    private List<FreeRoom> compute(List<com.smartcampus.backend.booking.Booking> bookings) {
        return FreeRoomCalculator.compute(List.of(a, b, c), bookings, now, closing, Duration.ofMinutes(30));
    }

    @Test
    void roomsWithoutBookingsAreFreeUntilClosing() {
        List<FreeRoom> free = compute(List.of());

        assertEquals(3, free.size());
        assertEquals(closing, free.get(0).freeUntil());
        assertEquals(11 * 60, free.get(0).freeMinutes());
    }

    @Test
    void aRoomOccupiedRightNowIsExcluded() {
        var inProgress = booking(1L, a, user(9L, Role.STAFF), local(21, 8, 0), local(21, 10, 0), "x");

        List<FreeRoom> free = compute(List.of(inProgress));

        assertTrue(free.stream().noneMatch(f -> f.room().id().equals(1L)));
    }

    @Test
    void freeUntilIsTheStartOfTheNextBooking() {
        var later = booking(1L, b, user(9L, Role.STAFF), local(21, 12, 0), local(21, 13, 0), "x");
        var evenLater = booking(2L, b, user(9L, Role.STAFF), local(21, 15, 0), local(21, 16, 0), "y");

        FreeRoom roomB = compute(List.of(evenLater, later)).stream()
                .filter(f -> f.room().id().equals(2L)).findFirst().orElseThrow();

        assertEquals(local(21, 12, 0), roomB.freeUntil());
        assertEquals(180, roomB.freeMinutes());
    }

    @Test
    void roomsFreeForLessThanTheMinimumDurationAreDropped() {
        var soon = booking(1L, c, user(9L, Role.STAFF), local(21, 9, 20), local(21, 10, 0), "x");

        assertTrue(compute(List.of(soon)).stream().noneMatch(f -> f.room().id().equals(3L)));
    }

    @Test
    void longestAvailabilityComesFirst() {
        var soon = booking(1L, a, user(9L, Role.STAFF), local(21, 10, 0), local(21, 11, 0), "x");

        List<FreeRoom> free = compute(List.of(soon));

        assertEquals("A", free.get(free.size() - 1).room().name());
    }
}
