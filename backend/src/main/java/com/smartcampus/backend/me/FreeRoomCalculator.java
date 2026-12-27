package com.smartcampus.backend.me;

import com.smartcampus.backend.booking.Booking;
import com.smartcampus.backend.me.dto.FreeRoomsResponse.FreeRoom;
import com.smartcampus.backend.room.Room;
import com.smartcampus.backend.room.dto.RoomResponse;
import java.time.Duration;
import java.time.Instant;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/** Pure computation of the rooms that are free "now" and for how long (no I/O, easy to unit test). */
final class FreeRoomCalculator {

    private FreeRoomCalculator() {
    }

    /**
     * @param rooms     candidate rooms (already restricted to the types the user may book)
     * @param bookings  confirmed bookings intersecting [now, closing)
     * @param minFree   rooms free for less than this are not worth proposing
     */
    static List<FreeRoom> compute(List<Room> rooms, List<Booking> bookings, Instant now, Instant closing,
                                  Duration minFree) {
        Map<Long, Instant> nextStart = new HashMap<>();
        java.util.Set<Long> busyNow = new java.util.HashSet<>();
        for (Booking booking : bookings) {
            Long roomId = booking.getRoom().getId();
            if (!booking.getStartTime().isAfter(now)) {
                busyNow.add(roomId);
            } else {
                nextStart.merge(roomId, booking.getStartTime(), (a, b) -> a.isBefore(b) ? a : b);
            }
        }
        return rooms.stream()
                .filter(room -> !busyNow.contains(room.getId()))
                .map(room -> {
                    Instant until = nextStart.getOrDefault(room.getId(), closing);
                    if (until.isAfter(closing)) {
                        until = closing;
                    }
                    return new FreeRoom(RoomResponse.from(room), until, Duration.between(now, until).toMinutes());
                })
                .filter(free -> free.freeMinutes() >= minFree.toMinutes())
                .sorted(Comparator.comparingLong(FreeRoom::freeMinutes).reversed()
                        .thenComparing(free -> free.room().name(), String.CASE_INSENSITIVE_ORDER))
                .toList();
    }
}
