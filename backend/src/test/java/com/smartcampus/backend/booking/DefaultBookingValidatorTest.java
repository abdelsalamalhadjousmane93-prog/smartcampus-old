package com.smartcampus.backend.booking;

import static com.smartcampus.backend.booking.BookingTestData.NOW;
import static com.smartcampus.backend.booking.BookingTestData.PROPERTIES;
import static com.smartcampus.backend.booking.BookingTestData.local;
import static com.smartcampus.backend.booking.BookingTestData.room;
import static com.smartcampus.backend.booking.BookingTestData.user;
import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.when;

import com.smartcampus.backend.booking.policy.AdminBookingPolicy;
import com.smartcampus.backend.booking.policy.BookingPolicyResolver;
import com.smartcampus.backend.booking.policy.StaffBookingPolicy;
import com.smartcampus.backend.booking.policy.StudentBookingPolicy;
import com.smartcampus.backend.common.exception.ApiException;
import com.smartcampus.backend.common.exception.ErrorCode;
import com.smartcampus.backend.config.CampusTime;
import com.smartcampus.backend.room.Room;
import com.smartcampus.backend.room.RoomType;
import com.smartcampus.backend.user.Role;
import com.smartcampus.backend.user.User;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.api.function.Executable;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class DefaultBookingValidatorTest {

    @Mock
    private BookingRepository bookings;

    private DefaultBookingValidator validator;
    private User staff;
    private User student;
    private Room amphitheater;
    private Room studyRoom;

    @BeforeEach
    void setUp() {
        CampusTime campusTime = new CampusTime(Clock.fixed(NOW, ZoneOffset.UTC), PROPERTIES);
        BookingPolicyResolver policies = new BookingPolicyResolver(
                List.of(new StudentBookingPolicy(), new StaffBookingPolicy(), new AdminBookingPolicy()));
        validator = new DefaultBookingValidator(policies, PROPERTIES, campusTime, bookings);

        staff = user(1, Role.STAFF);
        student = user(2, Role.STUDENT);
        amphitheater = room(10, RoomType.AMPHITHEATER);
        studyRoom = room(11, RoomType.STUDY_ROOM);
    }

    private static void assertRule(ErrorCode expected, Executable executable) {
        ApiException exception = assertThrows(ApiException.class, executable);
        assertEquals(expected, exception.code());
    }

    private static BookingCandidate candidate(User user, Room room, Instant start, Instant end, String purpose) {
        return new BookingCandidate(user, room, start, end, purpose, false);
    }

    // ---- valid bookings -----------------------------------------------------

    @Test
    void staffCanBookAnAmphitheaterForFourHoursWithAPurpose() {
        BookingCandidate candidate = candidate(staff, amphitheater,
                local(2026, 12, 22, 10, 0), local(2026, 12, 22, 14, 0), "Software Engineering");
        assertDoesNotThrow(() -> validator.validate(candidate));
    }

    @Test
    void studentCanBookAStudyRoomForTwoHoursWithoutPurpose() {
        BookingCandidate candidate = candidate(student, studyRoom,
                local(2026, 12, 22, 10, 0), local(2026, 12, 22, 12, 0), null);
        assertDoesNotThrow(() -> validator.validate(candidate));
    }

    @Test
    void aBookingMayEndExactlyAtClosingTime() {
        BookingCandidate candidate = candidate(staff, amphitheater,
                local(2026, 12, 22, 18, 0), local(2026, 12, 22, 20, 0), "Evening lecture");
        assertDoesNotThrow(() -> validator.validate(candidate));
    }

    // ---- room type, purpose, state ------------------------------------------

    @Test
    void studentCannotBookAnAmphitheater() {
        assertRule(ErrorCode.ROOM_TYPE_NOT_ALLOWED, () -> validator.validate(candidate(student, amphitheater,
                local(2026, 12, 22, 10, 0), local(2026, 12, 22, 11, 0), null)));
    }

    @Test
    void staffMustProvideAPurpose() {
        assertRule(ErrorCode.PURPOSE_REQUIRED, () -> validator.validate(candidate(staff, amphitheater,
                local(2026, 12, 22, 10, 0), local(2026, 12, 22, 12, 0), "   ")));
    }

    @Test
    void anInactiveRoomCannotBeBooked() {
        amphitheater.setActive(false);
        assertRule(ErrorCode.ROOM_INACTIVE, () -> validator.validate(candidate(staff, amphitheater,
                local(2026, 12, 22, 10, 0), local(2026, 12, 22, 12, 0), "Course")));
    }

    @Test
    void aDeactivatedUserCannotBook() {
        staff.setActive(false);
        assertRule(ErrorCode.ACCOUNT_DISABLED, () -> validator.validate(candidate(staff, amphitheater,
                local(2026, 12, 22, 10, 0), local(2026, 12, 22, 12, 0), "Course")));
    }

    // ---- duration -----------------------------------------------------------

    @Test
    void studentCannotBookMoreThanTwoHours() {
        assertRule(ErrorCode.BOOKING_INVALID_DURATION, () -> validator.validate(candidate(student, studyRoom,
                local(2026, 12, 22, 10, 0), local(2026, 12, 22, 13, 0), null)));
    }

    @Test
    void staffCannotBookMoreThanFourHours() {
        assertRule(ErrorCode.BOOKING_INVALID_DURATION, () -> validator.validate(candidate(staff, amphitheater,
                local(2026, 12, 22, 9, 0), local(2026, 12, 22, 14, 0), "Course")));
    }

    @Test
    void aBookingMustLastAtLeastThirtyMinutes() {
        assertRule(ErrorCode.BOOKING_INVALID_DURATION, () -> validator.validate(candidate(staff, amphitheater,
                local(2026, 12, 22, 10, 0), local(2026, 12, 22, 10, 15), "Course")));
    }

    @Test
    void theEndMustBeAfterTheStart() {
        assertRule(ErrorCode.BOOKING_INVALID_DURATION, () -> validator.validate(candidate(staff, amphitheater,
                local(2026, 12, 22, 12, 0), local(2026, 12, 22, 10, 0), "Course")));
    }

    // ---- time window --------------------------------------------------------

    @Test
    void aBookingCannotStartInThePast() {
        assertRule(ErrorCode.BOOKING_IN_PAST, () -> validator.validate(candidate(staff, amphitheater,
                local(2026, 12, 21, 8, 0), local(2026, 12, 21, 10, 0), "Course")));
    }

    @Test
    void aBookingCannotStartBeforeOpeningTime() {
        assertRule(ErrorCode.BOOKING_OUTSIDE_HOURS, () -> validator.validate(candidate(staff, amphitheater,
                local(2026, 12, 22, 7, 0), local(2026, 12, 22, 9, 0), "Course")));
    }

    @Test
    void aBookingCannotEndAfterClosingTime() {
        assertRule(ErrorCode.BOOKING_OUTSIDE_HOURS, () -> validator.validate(candidate(staff, amphitheater,
                local(2026, 12, 22, 19, 0), local(2026, 12, 22, 21, 0), "Course")));
    }

    @Test
    void aBookingCannotSpanSeveralDays() {
        assertRule(ErrorCode.BOOKING_OUTSIDE_HOURS, () -> validator.validate(candidate(staff, amphitheater,
                local(2026, 12, 22, 19, 0), local(2026, 12, 23, 9, 0), "Course")));
    }

    @Test
    void aBookingCannotBeMadeMoreThanFourteenDaysAhead() {
        assertRule(ErrorCode.BOOKING_TOO_FAR, () -> validator.validate(candidate(staff, amphitheater,
                local(2027, 1, 12, 10, 0), local(2027, 1, 12, 12, 0), "Course")));
    }

    @Test
    void theHorizonDoesNotApplyToFollowingOccurrencesOfASeries() {
        BookingCandidate laterOccurrence = new BookingCandidate(staff, amphitheater,
                local(2027, 1, 26, 10, 0), local(2027, 1, 26, 12, 0), "Course", true);
        assertDoesNotThrow(() -> validator.validate(laterOccurrence));
    }

    // ---- limit of upcoming bookings -----------------------------------------

    @Test
    void studentCannotExceedThreeUpcomingBookings() {
        when(bookings.countByUserIdAndStatusAndStartTimeAfter(2L, BookingStatus.CONFIRMED, NOW)).thenReturn(3L);
        assertRule(ErrorCode.BOOKING_LIMIT_REACHED, () -> validator.validate(candidate(student, studyRoom,
                local(2026, 12, 22, 10, 0), local(2026, 12, 22, 11, 0), null)));
    }

    @Test
    void studentWithTwoUpcomingBookingsCanBookAgain() {
        when(bookings.countByUserIdAndStatusAndStartTimeAfter(2L, BookingStatus.CONFIRMED, NOW)).thenReturn(2L);
        assertDoesNotThrow(() -> validator.validate(candidate(student, studyRoom,
                local(2026, 12, 22, 10, 0), local(2026, 12, 22, 11, 0), null)));
    }
}
