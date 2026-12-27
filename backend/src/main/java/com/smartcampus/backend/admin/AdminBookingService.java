package com.smartcampus.backend.admin;

import com.smartcampus.backend.admin.dto.AdminBookingResponse;
import com.smartcampus.backend.common.web.PageResponse;

/** ADM-03: supervision of every booking of the campus. */
public interface AdminBookingService {

    PageResponse<AdminBookingResponse> search(AdminBookingFilter filter, int page, int size);

    /** Cancels a booking that has not ended yet; a reason is mandatory and is shown to the booker. */
    AdminBookingResponse cancel(String adminEmail, Long bookingId, String reason);

    /** CSV export (UTF-8, semicolon separated) of the bookings matching the filter, capped at {@value #EXPORT_LIMIT} rows. */
    String exportCsv(AdminBookingFilter filter);

    int EXPORT_LIMIT = 5000;
}
