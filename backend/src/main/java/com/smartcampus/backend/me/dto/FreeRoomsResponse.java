package com.smartcampus.backend.me.dto;

import com.smartcampus.backend.room.dto.RoomResponse;
import java.time.Instant;
import java.util.List;

/** Rooms the user may book that are free right now. {@code campusOpen} is false outside opening hours. */
public record FreeRoomsResponse(boolean campusOpen, Instant closesAt, List<FreeRoom> rooms) {

    /** {@code freeUntil}: start of the next booking of the room, or closing time. */
    public record FreeRoom(RoomResponse room, Instant freeUntil, long freeMinutes) {
    }
}
