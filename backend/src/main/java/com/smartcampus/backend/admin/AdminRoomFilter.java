package com.smartcampus.backend.admin;

import com.smartcampus.backend.room.RoomType;

/** Optional filters of the admin room list; {@code active == null} returns active and inactive rooms. */
public record AdminRoomFilter(String q, String building, RoomType type, Boolean active) {
}
