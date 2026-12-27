package com.smartcampus.backend.admin.dto;

import com.smartcampus.backend.room.Equipment;
import com.smartcampus.backend.room.Room;
import com.smartcampus.backend.room.RoomType;
import com.smartcampus.backend.room.dto.EquipmentResponse;
import java.util.Comparator;
import java.util.List;

public record AdminRoomResponse(
        Long id,
        String name,
        String building,
        int floor,
        int capacity,
        RoomType type,
        String description,
        boolean active,
        List<EquipmentResponse> equipment,
        long upcomingBookings) {

    public static AdminRoomResponse from(Room room, long upcomingBookings) {
        List<EquipmentResponse> equipment = room.getEquipment().stream()
                .sorted(Comparator.comparing(Equipment::getName, String.CASE_INSENSITIVE_ORDER))
                .map(EquipmentResponse::from)
                .toList();
        return new AdminRoomResponse(room.getId(), room.getName(), room.getBuilding(), room.getFloor(),
                room.getCapacity(), room.getType(), room.getDescription(), room.isActive(), equipment,
                upcomingBookings);
    }
}
