package com.smartcampus.backend.me;

import static com.smartcampus.backend.me.MeTestData.PROPERTIES;
import static com.smartcampus.backend.me.MeTestData.booking;
import static com.smartcampus.backend.me.MeTestData.campusTime;
import static com.smartcampus.backend.me.MeTestData.local;
import static com.smartcampus.backend.me.MeTestData.room;
import static com.smartcampus.backend.me.MeTestData.user;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;

import com.smartcampus.backend.booking.BookingRepository;
import com.smartcampus.backend.booking.BookingStatus;
import com.smartcampus.backend.booking.policy.AdminBookingPolicy;
import com.smartcampus.backend.booking.policy.BookingPolicyResolver;
import com.smartcampus.backend.booking.policy.StaffBookingPolicy;
import com.smartcampus.backend.booking.policy.StudentBookingPolicy;
import com.smartcampus.backend.me.dto.MySummaryResponse;
import com.smartcampus.backend.room.RoomType;
import com.smartcampus.backend.user.Role;
import com.smartcampus.backend.user.User;
import com.smartcampus.backend.user.UserService;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class MySummaryServiceImplTest {

    @Mock
    private UserService userService;
    @Mock
    private BookingRepository bookingRepository;

    private MySummaryServiceImpl service;

    @BeforeEach
    void setUp() {
        BookingPolicyResolver resolver = new BookingPolicyResolver(
                List.of(new StudentBookingPolicy(), new StaffBookingPolicy(), new AdminBookingPolicy()));
        service = new MySummaryServiceImpl(userService, bookingRepository, resolver, PROPERTIES, campusTime());
    }

    @Test
    void studentSummaryShowsTheQuotaTheNextBookingsAndTheMonthlyActivity() {
        User student = user(2L, Role.STUDENT);
        var study = room(1L, "Study Room 1", RoomType.STUDY_ROOM);
        var first = booking(1L, study, student, local(22, 10, 0), local(22, 12, 0), "Revision");
        var second = booking(2L, study, student, local(23, 14, 0), local(23, 15, 30), null);
        when(userService.getByEmail("user2@usms.ac.ma")).thenReturn(student);
        when(bookingRepository.countByUserIdAndStatusAndStartTimeAfter(eq(2L), eq(BookingStatus.CONFIRMED), any()))
                .thenReturn(2L);
        when(bookingRepository.findByUserIdAndStatusAndEndTimeAfterOrderByStartTime(eq(2L), eq(BookingStatus.CONFIRMED), any()))
                .thenReturn(List.of(first, second));
        when(bookingRepository.findByUserIdAndStatusAndStartTimeGreaterThanEqualAndStartTimeLessThan(
                eq(2L), eq(BookingStatus.CONFIRMED), any(), any())).thenReturn(List.of(first, second));

        MySummaryResponse summary = service.summary("user2@usms.ac.ma");

        assertEquals(2, summary.upcomingBookings());
        assertEquals(3, summary.maxActiveBookings());
        assertEquals(1, summary.remainingBookings());
        assertEquals(2, summary.nextBookings().size());
        assertEquals(2, summary.bookingsThisMonth());
        assertEquals(3.5, summary.hoursThisMonth());
        assertEquals(120, summary.rules().maxDurationMinutes());
        assertEquals(2, summary.rules().allowedTypes().size());
    }

    @Test
    void remainingNeverGoesBelowZero() {
        User student = user(2L, Role.STUDENT);
        when(userService.getByEmail("user2@usms.ac.ma")).thenReturn(student);
        when(bookingRepository.countByUserIdAndStatusAndStartTimeAfter(eq(2L), eq(BookingStatus.CONFIRMED), any()))
                .thenReturn(5L);

        assertEquals(0, service.summary("user2@usms.ac.ma").remainingBookings());
    }

    @Test
    void staffHaveNoLimitOnUpcomingBookings() {
        User staff = user(3L, Role.STAFF);
        when(userService.getByEmail("user3@usms.ac.ma")).thenReturn(staff);

        MySummaryResponse summary = service.summary("user3@usms.ac.ma");

        assertNull(summary.maxActiveBookings());
        assertNull(summary.remainingBookings());
    }
}
