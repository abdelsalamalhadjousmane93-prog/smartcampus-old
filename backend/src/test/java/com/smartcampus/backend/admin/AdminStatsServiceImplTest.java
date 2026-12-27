package com.smartcampus.backend.admin;

import static com.smartcampus.backend.admin.AdminTestData.PROPERTIES;
import static com.smartcampus.backend.admin.AdminTestData.campusTime;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.when;

import com.smartcampus.backend.admin.dto.OverviewResponse;
import com.smartcampus.backend.audit.SecurityEventRepository;
import com.smartcampus.backend.audit.SecurityEventType;
import com.smartcampus.backend.booking.BookingRepository;
import com.smartcampus.backend.booking.BookingStatus;
import com.smartcampus.backend.common.exception.ApiException;
import com.smartcampus.backend.common.exception.ErrorCode;
import com.smartcampus.backend.room.RoomRepository;
import com.smartcampus.backend.user.Role;
import com.smartcampus.backend.user.UserRepository;
import java.time.LocalDate;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class AdminStatsServiceImplTest {

    @Mock
    private RoomRepository roomRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private BookingRepository bookingRepository;
    @Mock
    private SecurityEventRepository securityEventRepository;

    private AdminStatsServiceImpl service;

    @BeforeEach
    void setUp() {
        service = new AdminStatsServiceImpl(roomRepository, userRepository, bookingRepository,
                securityEventRepository, campusTime(), PROPERTIES);
    }

    @Test
    void rejectsAReversedPeriod() {
        ApiException ex = assertThrows(ApiException.class,
                () -> service.occupancy(LocalDate.of(2026, 12, 10), LocalDate.of(2026, 12, 1)));

        assertEquals(ErrorCode.INVALID_PERIOD, ex.code());
    }

    @Test
    void rejectsAPeriodLongerThanAYear() {
        ApiException ex = assertThrows(ApiException.class,
                () -> service.occupancy(LocalDate.of(2025, 1, 1), LocalDate.of(2026, 12, 31)));

        assertEquals(ErrorCode.INVALID_PERIOD, ex.code());
    }

    @Test
    void overviewAggregatesCountsAndCancellationRate() {
        when(roomRepository.count()).thenReturn(12L);
        when(roomRepository.countByActiveTrue()).thenReturn(10L);
        lenient().when(userRepository.countByRole(any(Role.class))).thenReturn(5L);
        when(userRepository.countByRole(Role.ADMIN)).thenReturn(1L);
        when(bookingRepository.countByCreatedAtGreaterThanEqual(any())).thenReturn(40L);
        when(bookingRepository.countByStatusAndCreatedAtGreaterThanEqual(eq(BookingStatus.CANCELLED), any()))
                .thenReturn(10L);
        when(securityEventRepository.countByTypeAndCreatedAtGreaterThanEqual(eq(SecurityEventType.LOGIN_FAILED), any()))
                .thenReturn(7L);

        OverviewResponse overview = service.overview();

        assertEquals(2, overview.rooms().inactive());
        assertEquals(11L, overview.users().total());
        assertEquals(0.25, overview.bookings().cancellationRate30d());
        assertEquals(7L, overview.security().failedLogins24h());
    }
}
