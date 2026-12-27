package com.smartcampus.backend.admin;

import com.smartcampus.backend.admin.dto.AdminBookingResponse;
import com.smartcampus.backend.booking.Booking;
import com.smartcampus.backend.booking.BookingRepository;
import com.smartcampus.backend.booking.BookingStatus;
import com.smartcampus.backend.common.exception.ApiException;
import com.smartcampus.backend.common.exception.ErrorCode;
import com.smartcampus.backend.common.exception.ResourceNotFoundException;
import com.smartcampus.backend.common.web.PageResponse;
import com.smartcampus.backend.config.CampusTime;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class AdminBookingServiceImpl implements AdminBookingService {

    private final BookingRepository bookingRepository;
    private final AdminBookingSearchDao searchDao;
    private final AdminAuditService auditService;
    private final CampusTime campusTime;

    public AdminBookingServiceImpl(BookingRepository bookingRepository, AdminBookingSearchDao searchDao,
                                   AdminAuditService auditService, CampusTime campusTime) {
        this.bookingRepository = bookingRepository;
        this.searchDao = searchDao;
        this.auditService = auditService;
        this.campusTime = campusTime;
    }

    @Override
    public PageResponse<AdminBookingResponse> search(AdminBookingFilter filter, int page, int size) {
        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), 100);
        AdminBookingSearchDao.SearchResult result = searchDao.search(criteria(filter), safePage, safeSize);
        List<AdminBookingResponse> content = result.bookings().stream().map(AdminBookingResponse::from).toList();
        return PageResponse.of(content, safePage, safeSize, result.total());
    }

    @Override
    @Transactional
    public AdminBookingResponse cancel(String adminEmail, Long bookingId, String reason) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking", bookingId));
        if (booking.getStatus() == BookingStatus.CANCELLED) {
            throw new ApiException(ErrorCode.BOOKING_ALREADY_CANCELLED);
        }
        if (!booking.getEndTime().isAfter(campusTime.now())) {
            throw new ApiException(ErrorCode.BOOKING_ALREADY_ENDED);
        }
        String trimmed = reason.trim();
        booking.cancel(trimmed);
        auditService.record(adminEmail, AdminAction.BOOKING_CANCELLED, "BOOKING", bookingId,
                booking.getRoom().getName() + " / " + booking.getUser().getEmail() + ": " + trimmed);
        return AdminBookingResponse.from(booking);
    }

    @Override
    public String exportCsv(AdminBookingFilter filter) {
        List<Booking> bookings = searchDao.search(criteria(filter), 0, EXPORT_LIMIT).bookings();
        return BookingCsvWriter.write(bookings, campusTime.zone());
    }

    private AdminBookingSearchDao.Criteria criteria(AdminBookingFilter f) {
        return new AdminBookingSearchDao.Criteria(f.roomId(), f.userId(), f.q(), f.status(),
                f.from() == null ? null : campusTime.startOfDay(f.from()),
                f.to() == null ? null : campusTime.endOfDay(f.to()));
    }
}
