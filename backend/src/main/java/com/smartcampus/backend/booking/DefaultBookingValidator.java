package com.smartcampus.backend.booking;

import com.smartcampus.backend.booking.policy.BookingPolicyResolver;
import com.smartcampus.backend.booking.policy.BookingRules;
import com.smartcampus.backend.common.exception.AccountDisabledException;
import com.smartcampus.backend.common.exception.BookingRuleException;
import com.smartcampus.backend.common.exception.ErrorCode;
import com.smartcampus.backend.config.BookingProperties;
import com.smartcampus.backend.config.CampusTime;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalTime;
import java.time.ZonedDateTime;
import org.springframework.stereotype.Component;

@Component
public class DefaultBookingValidator implements BookingValidator {

    private final BookingPolicyResolver policies;
    private final BookingProperties properties;
    private final CampusTime campusTime;
    private final BookingRepository bookings;

    public DefaultBookingValidator(BookingPolicyResolver policies, BookingProperties properties,
                                   CampusTime campusTime, BookingRepository bookings) {
        this.policies = policies;
        this.properties = properties;
        this.campusTime = campusTime;
        this.bookings = bookings;
    }

    @Override
    public void validate(BookingCandidate candidate) {
        if (!candidate.user().isActive()) {
            throw new AccountDisabledException();
        }
        if (!candidate.room().isActive()) {
            throw new BookingRuleException(ErrorCode.ROOM_INACTIVE, "This room is not available for booking");
        }

        BookingRules rules = policies.rulesFor(candidate.user().getRole());
        checkRoomType(candidate, rules);
        checkPurpose(candidate, rules);
        checkDuration(candidate, rules);
        checkNotInThePast(candidate);
        checkOpeningHours(candidate);
        if (!candidate.skipHorizon()) {
            checkHorizon(candidate);
        }
        checkActiveBookingsLimit(candidate, rules);
    }

    private void checkRoomType(BookingCandidate candidate, BookingRules rules) {
        if (!rules.allows(candidate.room().getType())) {
            throw new BookingRuleException(ErrorCode.ROOM_TYPE_NOT_ALLOWED,
                    "Your role cannot book rooms of type " + candidate.room().getType());
        }
    }

    private void checkPurpose(BookingCandidate candidate, BookingRules rules) {
        boolean blank = candidate.purpose() == null || candidate.purpose().isBlank();
        if (rules.purposeRequired() && blank) {
            throw new BookingRuleException(ErrorCode.PURPOSE_REQUIRED, "A purpose or course name is required");
        }
    }

    private void checkDuration(BookingCandidate candidate, BookingRules rules) {
        Duration duration = Duration.between(candidate.start(), candidate.end());
        Duration min = Duration.ofMinutes(properties.minDurationMinutes());
        if (duration.compareTo(min) < 0) {
            throw new BookingRuleException(ErrorCode.BOOKING_INVALID_DURATION,
                    "A booking lasts at least " + min.toMinutes() + " minutes");
        }
        if (duration.compareTo(rules.maxDuration()) > 0) {
            throw new BookingRuleException(ErrorCode.BOOKING_INVALID_DURATION,
                    "A booking lasts at most " + rules.maxDuration().toHours() + " hours for your role");
        }
    }

    private void checkNotInThePast(BookingCandidate candidate) {
        if (!candidate.start().isAfter(campusTime.now())) {
            throw new BookingRuleException(ErrorCode.BOOKING_IN_PAST, "A booking must start in the future");
        }
    }

    private void checkOpeningHours(BookingCandidate candidate) {
        ZonedDateTime start = candidate.start().atZone(campusTime.zone());
        ZonedDateTime end = candidate.end().atZone(campusTime.zone());
        LocalTime opens = properties.opensAtTime();
        LocalTime closes = properties.closesAtTime();

        boolean sameDay = start.toLocalDate().equals(end.toLocalDate());
        boolean startsInside = !start.toLocalTime().isBefore(opens);
        boolean endsInside = !end.toLocalTime().isAfter(closes);
        if (!sameDay || !startsInside || !endsInside) {
            throw new BookingRuleException(ErrorCode.BOOKING_OUTSIDE_HOURS,
                    "Bookings must be between " + opens + " and " + closes);
        }
    }

    private void checkHorizon(BookingCandidate candidate) {
        Instant limit = campusTime.now().plus(Duration.ofDays(properties.maxAdvanceDays()));
        if (candidate.start().isAfter(limit)) {
            throw new BookingRuleException(ErrorCode.BOOKING_TOO_FAR,
                    "A booking can be made at most " + properties.maxAdvanceDays() + " days in advance");
        }
    }

    private void checkActiveBookingsLimit(BookingCandidate candidate, BookingRules rules) {
        Integer max = rules.maxActiveBookings();
        if (max == null) {
            return;
        }
        long active = bookings.countByUserIdAndStatusAndStartTimeAfter(
                candidate.user().getId(), BookingStatus.CONFIRMED, campusTime.now());
        if (active >= max) {
            throw new BookingRuleException(ErrorCode.BOOKING_LIMIT_REACHED,
                    "You already have " + max + " upcoming bookings");
        }
    }
}
