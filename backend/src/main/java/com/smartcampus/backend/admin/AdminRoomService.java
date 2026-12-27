package com.smartcampus.backend.admin;

import com.smartcampus.backend.admin.dto.AdminRoomResponse;
import com.smartcampus.backend.admin.dto.RoomRequest;
import com.smartcampus.backend.booking.dto.BookingResponse;
import com.smartcampus.backend.common.web.PageResponse;
import java.util.List;

/** ADM-01: management of rooms (rooms are never deleted, only deactivated). */
public interface AdminRoomService {

    PageResponse<AdminRoomResponse> search(AdminRoomFilter filter, int page, int size);

    AdminRoomResponse get(Long id);

    AdminRoomResponse create(String adminEmail, RoomRequest request);

    AdminRoomResponse update(String adminEmail, Long id, RoomRequest request);

    /** Activates or deactivates a room; deactivation is refused while confirmed bookings are still upcoming (RG7). */
    AdminRoomResponse setActive(String adminEmail, Long id, boolean active);

    /** Confirmed bookings that have not ended yet, i.e. those blocking a deactivation. */
    List<BookingResponse> upcomingBookings(Long id);

    List<String> buildings();
}
