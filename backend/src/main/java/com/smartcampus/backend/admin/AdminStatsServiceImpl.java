package com.smartcampus.backend.admin;

import com.smartcampus.backend.admin.dto.OccupancyResponse;
import com.smartcampus.backend.admin.dto.OverviewResponse;
import com.smartcampus.backend.audit.SecurityEventRepository;
import com.smartcampus.backend.audit.SecurityEventType;
import com.smartcampus.backend.booking.BookingRepository;
import com.smartcampus.backend.booking.BookingStatus;
import com.smartcampus.backend.common.exception.ApiException;
import com.smartcampus.backend.common.exception.ErrorCode;
import com.smartcampus.backend.config.BookingProperties;
import com.smartcampus.backend.config.CampusTime;
import com.smartcampus.backend.room.RoomRepository;
import com.smartcampus.backend.user.Role;
import com.smartcampus.backend.user.UserRepository;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.LinkedHashMap;
import java.util.Map;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class AdminStatsServiceImpl implements AdminStatsService {

    private final RoomRepository roomRepository;
    private final UserRepository userRepository;
    private final BookingRepository bookingRepository;
    private final SecurityEventRepository securityEventRepository;
    private final CampusTime campusTime;
    private final OccupancyCalculator calculator;

    public AdminStatsServiceImpl(RoomRepository roomRepository, UserRepository userRepository,
                                 BookingRepository bookingRepository, SecurityEventRepository securityEventRepository,
                                 CampusTime campusTime, BookingProperties properties) {
        this.roomRepository = roomRepository;
        this.userRepository = userRepository;
        this.bookingRepository = bookingRepository;
        this.securityEventRepository = securityEventRepository;
        this.campusTime = campusTime;
        this.calculator = new OccupancyCalculator(properties.zoneId(), properties.opensAtTime(),
                properties.closesAtTime());
    }

    @Override
    public OverviewResponse overview() {
        Instant now = campusTime.now();
        LocalDate today = LocalDate.ofInstant(now, campusTime.zone());

        long totalRooms = roomRepository.count();
        long activeRooms = roomRepository.countByActiveTrue();

        Map<String, Long> byRole = new LinkedHashMap<>();
        for (Role role : Role.values()) {
            byRole.put(role.name(), userRepository.countByRole(role));
        }
        long totalUsers = byRole.values().stream().mapToLong(Long::longValue).sum();

        Instant since30d = now.minus(Duration.ofDays(30));
        long created30d = bookingRepository.countByCreatedAtGreaterThanEqual(since30d);
        long cancelled30d = bookingRepository.countByStatusAndCreatedAtGreaterThanEqual(BookingStatus.CANCELLED, since30d);
        double cancellationRate = created30d == 0 ? 0 : Math.round((double) cancelled30d / created30d * 10000) / 10000.0;

        Instant since24h = now.minus(Duration.ofHours(24));
        return new OverviewResponse(
                new OverviewResponse.Rooms(totalRooms, activeRooms, totalRooms - activeRooms),
                new OverviewResponse.Users(totalUsers, byRole, userRepository.countByActiveFalse(),
                        userRepository.countByLockedUntilAfter(now)),
                new OverviewResponse.Bookings(
                        bookingRepository.countByStatusAndStartTimeGreaterThanEqualAndStartTimeLessThan(
                                BookingStatus.CONFIRMED, campusTime.startOfDay(today), campusTime.endOfDay(today)),
                        bookingRepository.countByStatusAndStartTimeGreaterThanEqualAndStartTimeLessThan(
                                BookingStatus.CONFIRMED, campusTime.startOfDay(today),
                                campusTime.endOfDay(today.plusDays(6))),
                        bookingRepository.countByStatusAndEndTimeAfter(BookingStatus.CONFIRMED, now),
                        created30d, cancelled30d, cancellationRate),
                new OverviewResponse.Security(
                        securityEventRepository.countByTypeAndCreatedAtGreaterThanEqual(
                                SecurityEventType.LOGIN_FAILED, since24h),
                        securityEventRepository.countByTypeAndCreatedAtGreaterThanEqual(
                                SecurityEventType.ACCOUNT_LOCKED, since24h)));
    }

    @Override
    public OccupancyResponse occupancy(LocalDate from, LocalDate to) {
        if (from == null || to == null || to.isBefore(from)
                || ChronoUnit.DAYS.between(from, to) + 1 > MAX_PERIOD_DAYS) {
            throw new ApiException(ErrorCode.INVALID_PERIOD,
                    "The period must be between 1 and " + MAX_PERIOD_DAYS + " days and 'from' must not be after 'to'");
        }
        Instant start = campusTime.startOfDay(from);
        Instant end = campusTime.endOfDay(to);
        var confirmed = bookingRepository.findIntersecting(BookingStatus.CONFIRMED, start, end);
        long cancelled = bookingRepository.findIntersecting(BookingStatus.CANCELLED, start, end).size();
        return calculator.compute(roomRepository.findByActiveTrue(), confirmed, cancelled, from, to);
    }
}
