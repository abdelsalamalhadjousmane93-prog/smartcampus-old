package com.smartcampus.backend.booking;

import com.smartcampus.backend.booking.dto.AvailabilityResponse;
import com.smartcampus.backend.booking.dto.BookingResponse;
import com.smartcampus.backend.booking.dto.ScheduleEntryResponse;
import com.smartcampus.backend.common.web.PageResponse;
import java.time.LocalDate;
import java.util.List;

/** Read side of the bookings: personal list, room availability and weekly schedule. */
public interface BookingQueryService {

    PageResponse<BookingResponse> myBookings(String userEmail, BookingFilter filter, int page, int size);

    /** Occupied slots of one campus-local day; contains no personal data. */
    AvailabilityResponse availability(Long roomId, LocalDate date);

    /**
     * Confirmed bookings of the Monday-to-Sunday week containing {@code weekStart}, with booker details.
     * Intended for staff and administrators.
     */
    List<ScheduleEntryResponse> weeklySchedule(Long roomId, LocalDate weekStart, String requesterEmail);
}
