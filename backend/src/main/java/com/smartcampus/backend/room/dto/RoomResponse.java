package com.smartcampus.backend.room.dto;

import com.smartcampus.backend.room.Equipment;
import com.smartcampus.backend.room.Room;
import com.smartcampus.backend.room.RoomType;
import java.util.Comparator;
import java.util.List;

public record RoomResponse(
        Long id,
        String name,
        String building,
        int floor,
        int capacity,
        RoomType type,
        String description,
        boolean active,
        List<String> equipment) {

    public static RoomResponse from(Room room) {
        List<String> equipment = room.getEquipment().stream()
                .map(Equipment::getName)
                .sorted(Comparator.naturalOrder())
                .toList();
        return new RoomResponse(room.getId(), room.getName(), room.getBuilding(), room.getFloor(),
                room.getCapacity(), room.getType(), room.getDescription(), room.isActive(), equipment);
    }
}
