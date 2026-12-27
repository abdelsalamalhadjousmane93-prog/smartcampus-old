package com.smartcampus.backend.admin;

/** Administrative operations recorded in the audit log. */
public enum AdminAction {
    ROOM_CREATED,
    ROOM_UPDATED,
    ROOM_ACTIVATED,
    ROOM_DEACTIVATED,
    EQUIPMENT_CREATED,
    EQUIPMENT_RENAMED,
    EQUIPMENT_DELETED,
    USER_ROLE_CHANGED,
    USER_ACTIVATED,
    USER_DEACTIVATED,
    USER_UNLOCKED,
    BOOKING_CANCELLED
}
