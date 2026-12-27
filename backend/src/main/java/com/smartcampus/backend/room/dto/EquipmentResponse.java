package com.smartcampus.backend.room.dto;

import com.smartcampus.backend.room.Equipment;

public record EquipmentResponse(Long id, String name) {

    public static EquipmentResponse from(Equipment equipment) {
        return new EquipmentResponse(equipment.getId(), equipment.getName());
    }
}
