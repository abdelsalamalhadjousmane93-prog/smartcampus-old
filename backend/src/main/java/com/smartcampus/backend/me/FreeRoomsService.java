package com.smartcampus.backend.me;

import com.smartcampus.backend.me.dto.FreeRoomsResponse;

public interface FreeRoomsService {

    /** Active rooms that the user's role may book and that nobody occupies at this moment. */
    FreeRoomsResponse availableNow(String userEmail);
}
