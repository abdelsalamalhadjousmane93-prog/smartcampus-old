package com.smartcampus.backend.admin;

import static com.smartcampus.backend.admin.AdminTestData.ADMIN_EMAIL;
import static com.smartcampus.backend.admin.AdminTestData.campusTime;
import static com.smartcampus.backend.admin.AdminTestData.local;
import static com.smartcampus.backend.admin.AdminTestData.room;
import static com.smartcampus.backend.admin.AdminTestData.user;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.smartcampus.backend.admin.dto.AdminBookingResponse;
import com.smartcampus.backend.booking.Booking;
import com.smartcampus.backend.booking.BookingRepository;
import com.smartcampus.backend.booking.BookingStatus;
import com.smartcampus.backend.common.exception.ApiException;
import com.smartcampus.backend.common.exception.ErrorCode;
import com.smartcampus.backend.room.RoomType;
import com.smartcampus.backend.user.Role;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class AdminBookingServiceImplTest {

    @Mock
    private BookingRepository bookingRepository;
    @Mock
    private AdminBookingSearchDao searchDao;
    @Mock
    private AdminAuditService auditService;

    private AdminBookingServiceImpl service;

    @BeforeEach
    void setUp() {
        service = new AdminBookingServiceImpl(bookingRepository, searchDao, auditService, campusTime());
    }

    private static Booking booking(int day, int startHour, int endHour) {
        return new Booking(room(1L, "Building A", RoomType.LAB), user(2L, Role.STAFF), local(day, startHour, 0),
                local(day, endHour, 0), "Lecture");
    }

    @Test
    void cancelStoresTheReasonAndAudits() {
        Booking upcoming = booking(22, 10, 12);
        when(bookingRepository.findById(7L)).thenReturn(Optional.of(upcoming));

        AdminBookingResponse response = service.cancel(ADMIN_EMAIL, 7L, "  Room flooded ");

        assertEquals(BookingStatus.CANCELLED, response.status());
        assertEquals("Room flooded", response.cancelReason());
        verify(auditService).record(eq(ADMIN_EMAIL), eq(AdminAction.BOOKING_CANCELLED), eq("BOOKING"), eq(7L), any());
    }

    @Test
    void cancellingAnAlreadyCancelledBookingIsRefused() {
        Booking cancelled = booking(22, 10, 12);
        cancelled.cancel("earlier");
        when(bookingRepository.findById(7L)).thenReturn(Optional.of(cancelled));

        ApiException ex = assertThrows(ApiException.class, () -> service.cancel(ADMIN_EMAIL, 7L, "again"));

        assertEquals(ErrorCode.BOOKING_ALREADY_CANCELLED, ex.code());
    }

    @Test
    void cancellingAFinishedBookingIsRefused() {
        Booking finished = booking(21, 8, 9); // ended before "now" (09:00 Casablanca is the clock reference)
        when(bookingRepository.findById(7L)).thenReturn(Optional.of(finished));

        ApiException ex = assertThrows(ApiException.class, () -> service.cancel(ADMIN_EMAIL, 7L, "late"));

        assertEquals(ErrorCode.BOOKING_ALREADY_ENDED, ex.code());
    }

    @Test
    void exportBuildsACsvWithHeaderAndRows() {
        Booking booking = booking(22, 10, 12);
        when(searchDao.search(any(), eq(0), eq(AdminBookingService.EXPORT_LIMIT)))
                .thenReturn(new AdminBookingSearchDao.SearchResult(List.of(booking), 1));

        String csv = service.exportCsv(new AdminBookingFilter(null, null, null, null, null, null));

        String[] lines = csv.split("\r\n");
        assertEquals(2, lines.length);
        assertTrue(lines[0].startsWith("id;room;building"));
        assertTrue(lines[1].contains("2026-12-22 10:00"));
    }
}
