package com.smartcampus.backend.booking;

import static com.smartcampus.backend.booking.BookingTestData.NOW;
import static com.smartcampus.backend.booking.BookingTestData.PROPERTIES;
import static com.smartcampus.backend.booking.BookingTestData.local;
import static com.smartcampus.backend.booking.BookingTestData.room;
import static com.smartcampus.backend.booking.BookingTestData.user;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.smartcampus.backend.booking.dto.BookingResponse;
import com.smartcampus.backend.booking.dto.CreateBookingRequest;
import com.smartcampus.backend.booking.dto.RecurringBookingRequest;
import com.smartcampus.backend.booking.dto.RecurringBookingResponse;
import com.smartcampus.backend.common.exception.ApiException;
import com.smartcampus.backend.common.exception.BookingConflictException;
import com.smartcampus.backend.common.exception.BookingRuleException;
import com.smartcampus.backend.common.exception.ErrorCode;
import com.smartcampus.backend.config.CampusTime;
import com.smartcampus.backend.room.Room;
import com.smartcampus.backend.room.RoomRepository;
import com.smartcampus.backend.room.RoomType;
import com.smartcampus.backend.user.Role;
import com.smartcampus.backend.user.User;
import com.smartcampus.backend.user.UserService;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.test.util.ReflectionTestUtils;

@ExtendWith(MockitoExtension.class)
class BookingServiceImplTest {

    @Mock
    private UserService userService;
    @Mock
    private RoomRepository roomRepository;
    @Mock
    private BookingRepository bookingRepository;
    @Mock
    private BookingValidator validator;

    private BookingServiceImpl service;
    private User staff;
    private Room amphitheater;

    @BeforeEach
    void setUp() {
        CampusTime campusTime = new CampusTime(Clock.fixed(NOW, ZoneOffset.UTC), PROPERTIES);
        service = new BookingServiceImpl(userService, roomRepository, bookingRepository, validator,
                PROPERTIES, campusTime);

        staff = user(1, Role.STAFF);
        amphitheater = room(10, RoomType.AMPHITHEATER);

        lenient().when(userService.getByEmail(staff.getEmail())).thenReturn(staff);
        lenient().when(roomRepository.findById(10L)).thenReturn(Optional.of(amphitheater));
        lenient().when(bookingRepository.saveAndFlush(any(Booking.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));
    }

    private CreateBookingRequest request(String purpose) {
        return new CreateBookingRequest(10L, local(2026, 12, 22, 10, 0), local(2026, 12, 22, 12, 0), purpose);
    }

    // ---- create ---------------------------------------------------------------

    @Test
    void createValidatesThenSavesTheBooking() {
        BookingResponse response = service.create(staff.getEmail(), request("  Software Engineering  "));

        assertEquals("Software Engineering", response.purpose());
        assertEquals(BookingStatus.CONFIRMED, response.status());
        assertEquals(10L, response.roomId());
        verify(validator).validate(any(BookingCandidate.class));
        verify(bookingRepository).saveAndFlush(any(Booking.class));
    }

    @Test
    void createRefusesAnOverlappingSlot() {
        when(bookingRepository.existsConfirmedOverlap(10L, local(2026, 12, 22, 10, 0), local(2026, 12, 22, 12, 0)))
                .thenReturn(true);

        assertThrows(BookingConflictException.class, () -> service.create(staff.getEmail(), request("Course")));

        verify(bookingRepository, never()).saveAndFlush(any(Booking.class));
    }

    @Test
    void createTranslatesADatabaseConstraintViolationIntoAConflict() {
        when(bookingRepository.saveAndFlush(any(Booking.class))).thenThrow(new DataIntegrityViolationException("overlap"));

        assertThrows(BookingConflictException.class, () -> service.create(staff.getEmail(), request("Course")));
    }

    @Test
    void createDoesNotSaveWhenTheValidatorRefuses() {
        org.mockito.Mockito.doThrow(new BookingRuleException(ErrorCode.BOOKING_OUTSIDE_HOURS, "closed"))
                .when(validator).validate(any(BookingCandidate.class));

        assertThrows(BookingRuleException.class, () -> service.create(staff.getEmail(), request("Course")));

        verify(bookingRepository, never()).saveAndFlush(any(Booking.class));
    }

    // ---- recurring ------------------------------------------------------------

    private RecurringBookingRequest recurring(int weeks) {
        return new RecurringBookingRequest(10L, local(2026, 12, 22, 10, 0), local(2026, 12, 22, 12, 0), "Databases", weeks);
    }

    @Test
    void recurringCreatesOneBookingPerWeekSharingTheSameSeries() {
        RecurringBookingResponse response = service.createRecurring(staff.getEmail(), recurring(3));

        assertEquals(3, response.created().size());
        assertTrue(response.skipped().isEmpty());
        assertNotNull(response.seriesId());
        assertTrue(response.created().stream().allMatch(booking -> response.seriesId().equals(booking.seriesId())));
        assertEquals(local(2026, 12, 29, 10, 0), response.created().get(1).startTime());
        assertEquals(local(2027, 1, 5, 10, 0), response.created().get(2).startTime());
    }

    @Test
    void recurringSkipsConflictingOccurrencesAndReportsThem() {
        Instant secondWeek = local(2026, 12, 29, 10, 0);
        when(bookingRepository.existsConfirmedOverlap(eq(10L), any(Instant.class), any(Instant.class)))
                .thenAnswer(invocation -> secondWeek.equals(invocation.getArgument(1)));

        RecurringBookingResponse response = service.createRecurring(staff.getEmail(), recurring(3));

        assertEquals(2, response.created().size());
        assertEquals(1, response.skipped().size());
        assertEquals(secondWeek, response.skipped().get(0).startTime());
        assertEquals("BOOKING_CONFLICT", response.skipped().get(0).reason());
    }

    @Test
    void recurringFailsWhenNothingCanBeBooked() {
        when(bookingRepository.existsConfirmedOverlap(eq(10L), any(Instant.class), any(Instant.class))).thenReturn(true);

        assertThrows(BookingConflictException.class, () -> service.createRecurring(staff.getEmail(), recurring(2)));
    }

    @Test
    void onlyTheFirstOccurrenceIsSubjectToTheAdvanceLimit() {
        service.createRecurring(staff.getEmail(), recurring(3));

        ArgumentCaptor<BookingCandidate> captor = ArgumentCaptor.forClass(BookingCandidate.class);
        verify(validator, times(3)).validate(captor.capture());
        List<BookingCandidate> candidates = captor.getAllValues();
        assertFalse(candidates.get(0).skipHorizon());
        assertTrue(candidates.get(1).skipHorizon());
        assertTrue(candidates.get(2).skipHorizon());
    }

    @Test
    void recurringRefusesMoreWeeksThanAllowed() {
        assertThrows(BookingRuleException.class, () -> service.createRecurring(staff.getEmail(), recurring(9)));
    }

    // ---- cancel ---------------------------------------------------------------

    private Booking bookingOf(User owner, Instant start) {
        Booking booking = new Booking(amphitheater, owner, start, start.plusSeconds(7200), "Course");
        ReflectionTestUtils.setField(booking, "id", 100L);
        lenient().when(bookingRepository.findById(100L)).thenReturn(Optional.of(booking));
        return booking;
    }

    @Test
    void theOwnerCanCancelUpToOneHourBeforeTheStart() {
        Booking booking = bookingOf(staff, NOW.plusSeconds(3 * 3600));

        BookingResponse response = service.cancel(staff.getEmail(), 100L);

        assertEquals(BookingStatus.CANCELLED, response.status());
        assertEquals(BookingStatus.CANCELLED, booking.getStatus());
    }

    @Test
    void cancellingTooLateIsRefused() {
        bookingOf(staff, NOW.plusSeconds(30 * 60));

        ApiException exception = assertThrows(ApiException.class, () -> service.cancel(staff.getEmail(), 100L));

        assertEquals(ErrorCode.BOOKING_CANCEL_TOO_LATE, exception.code());
    }

    @Test
    void anotherUserCannotCancelTheBooking() {
        User other = user(2, Role.STAFF);
        when(userService.getByEmail(other.getEmail())).thenReturn(other);
        bookingOf(staff, NOW.plusSeconds(3 * 3600));

        ApiException exception = assertThrows(ApiException.class, () -> service.cancel(other.getEmail(), 100L));

        assertEquals(ErrorCode.ACCESS_DENIED, exception.code());
    }

    @Test
    void anAdministratorCanCancelAnyBookingEvenAtTheLastMinute() {
        User admin = user(3, Role.ADMIN);
        when(userService.getByEmail(admin.getEmail())).thenReturn(admin);
        Booking booking = bookingOf(staff, NOW.plusSeconds(10 * 60));

        service.cancel(admin.getEmail(), 100L);

        assertEquals(BookingStatus.CANCELLED, booking.getStatus());
        assertEquals("Cancelled by an administrator", booking.getCancelReason());
    }

    @Test
    void cancellingTwiceIsRefused() {
        Booking booking = bookingOf(staff, NOW.plusSeconds(3 * 3600));
        booking.cancel(null);

        ApiException exception = assertThrows(ApiException.class, () -> service.cancel(staff.getEmail(), 100L));

        assertEquals(ErrorCode.BOOKING_ALREADY_CANCELLED, exception.code());
    }
}
