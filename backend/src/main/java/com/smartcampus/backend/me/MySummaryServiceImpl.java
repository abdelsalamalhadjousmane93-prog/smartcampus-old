package com.smartcampus.backend.me;

import com.smartcampus.backend.booking.Booking;
import com.smartcampus.backend.booking.BookingRepository;
import com.smartcampus.backend.booking.BookingStatus;
import com.smartcampus.backend.booking.dto.BookingResponse;
import com.smartcampus.backend.booking.policy.BookingPolicyResolver;
import com.smartcampus.backend.booking.policy.BookingRules;
import com.smartcampus.backend.config.BookingProperties;
import com.smartcampus.backend.config.CampusTime;
import com.smartcampus.backend.me.dto.MySummaryResponse;
import com.smartcampus.backend.room.RoomType;
import com.smartcampus.backend.user.User;
import com.smartcampus.backend.user.UserService;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class MySummaryServiceImpl implements MySummaryService {

    private static final int NEXT_BOOKINGS = 3;

    private final UserService userService;
    private final BookingRepository bookingRepository;
    private final BookingPolicyResolver policyResolver;
    private final BookingProperties properties;
    private final CampusTime campusTime;

    public MySummaryServiceImpl(UserService userService, BookingRepository bookingRepository,
                                BookingPolicyResolver policyResolver, BookingProperties properties,
                                CampusTime campusTime) {
        this.userService = userService;
        this.bookingRepository = bookingRepository;
        this.policyResolver = policyResolver;
        this.properties = properties;
        this.campusTime = campusTime;
    }

    @Override
    public MySummaryResponse summary(String userEmail) {
        User user = userService.getByEmail(userEmail.trim().toLowerCase(Locale.ROOT));
        BookingRules rules = policyResolver.rulesFor(user.getRole());
        Instant now = campusTime.now();

        // Same definition as rule RG5, so "remaining" always agrees with what the validator will accept.
        int upcoming = (int) bookingRepository.countByUserIdAndStatusAndStartTimeAfter(
                user.getId(), BookingStatus.CONFIRMED, now);
        Integer max = rules.maxActiveBookings();
        Integer remaining = max == null ? null : Math.max(max - upcoming, 0);

        List<BookingResponse> next = bookingRepository
                .findByUserIdAndStatusAndEndTimeAfterOrderByStartTime(user.getId(), BookingStatus.CONFIRMED, now)
                .stream().limit(NEXT_BOOKINGS).map(BookingResponse::from).toList();

        LocalDate today = LocalDate.ofInstant(now, campusTime.zone());
        List<Booking> month = bookingRepository.findByUserIdAndStatusAndStartTimeGreaterThanEqualAndStartTimeLessThan(
                user.getId(), BookingStatus.CONFIRMED, campusTime.startOfDay(today.withDayOfMonth(1)),
                campusTime.startOfDay(today.withDayOfMonth(1).plusMonths(1)));
        double hours = Math.round(month.stream()
                .mapToLong(b -> Duration.between(b.getStartTime(), b.getEndTime()).toMinutes()).sum() / 60.0 * 10) / 10.0;

        List<RoomType> allowed = rules.allowedTypes().stream().sorted(Comparator.naturalOrder()).toList();
        return new MySummaryResponse(user.getRole(), upcoming, max, remaining, next, month.size(), hours,
                new MySummaryResponse.Rules(allowed, properties.minDurationMinutes(),
                        (int) rules.maxDuration().toMinutes(), properties.opensAt(), properties.closesAt(),
                        properties.maxAdvanceDays(), properties.cancelDeadlineHours()));
    }
}
