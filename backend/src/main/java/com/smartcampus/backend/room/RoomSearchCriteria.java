package com.smartcampus.backend.room;

import java.util.List;

/** Optional filters of the room catalogue. Null / empty values mean "no filter". */
public record RoomSearchCriteria(
        Integer minCapacity,
        RoomType type,
        String building,
        String query,
        List<Long> equipmentIds) {

    public List<Long> equipmentIdsOrEmpty() {
        return equipmentIds == null ? List.of() : equipmentIds;
    }
}
