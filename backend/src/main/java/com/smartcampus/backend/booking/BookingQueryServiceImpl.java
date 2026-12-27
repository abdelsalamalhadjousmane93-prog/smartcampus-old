package com.smartcampus.backend.booking;

import com.smartcampus.backend.booking.dto.AvailabilityResponse;
import com.smartcampus.backend.booking.dto.BookingResponse;
import com.smartcampus.backend.booking.dto.BusySlot;
import com.smartcampus.backend.booking.dto.ScheduleEntryResponse;
import com.smartcampus.backend.common.exception.ResourceNotFoundException;
import com.smartcampus.backend.common.web.PageResponse;
import com.smartcampus.backend.config.BookingProperties;
import com.smartcampus.backend.config.CampusTime;
import com.smartcampus.backend.room.RoomRepository;
import com.smartcampus.backend.user.User;
import com.smartcampus.backend.user.UserService;
import java.time.DayOfWeek;
import java.time.Instant;
import java.time.LocalDate;
import java.time.temporal.TemporalAdjusters;
import java.util.List;
import java.util.Locale;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class BookingQueryServiceImpl implements BookingQueryService {

    private static final int MAX_PAGE_SIZE = 100;

    private final UserService userService;
    private final RoomRepository roomRepository;
    private final BookingRepository bookingRepository;
    private final BookingSearchDao searchDao;
    private final BookingProperties properties;
    private final CampusTime campusTime;

    public BookingQueryServiceImpl(UserService userService, RoomRepository roomRepository,
                                   BookingRepository bookingRepository, BookingSearchDao searchDao,
                                   BookingProperties properties, CampusTime campusTime) {
        this.userService = userService;
        this.roomRepository = roomRepository;
        this.bookingRepository = bookingRepository;
        this.searchDao = searchDao;
        this.properties = properties;
        this.campusTime = campusTime;
    }

    @Override
    public PageResponse<BookingResponse> myBookings(String userEmail, BookingFilter filter, int page, int size) {
        User user = userService.getByEmail(userEmail.trim().toLowerCase(Locale.ROOT));
        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), MAX_PAGE_SIZE);

        Instant from = filter.from() == null ? null : campusTime.startOfDay(filter.from());
        Instant to = filter.to() == null ? null : campusTime.endOfDay(filter.to());

        BookingSearchDao.SearchResult result = searchDao.findForUser(
                user.getId(), filter.status(), filter.roomId(), from, to, filter.scope(), campusTime.now(), safePage, safeSize);
        List<BookingResponse> content = result.bookings().stream().map(BookingResponse::from).toList();
        return PageResponse.of(content, safePage, safeSize, result.total());
    }

    @Override
    public AvailabilityResponse availability(Long roomId, LocalDate date) {
        ensureRoomExists(roomId);
        List<BusySlot> busy = confirmedBookings(roomId, campusTime.startOfDay(date), campusTime.endOfDay(date))
                .stream()
                .map(booking -> new BusySlot(booking.getStartTime(), booking.getEndTime()))
                .toList();
        return new AvailabilityResponse(roomId, date, properties.opensAt(), properties.closesAt(),
                properties.zone(), busy);
    }

    @Override
    public List<ScheduleEntryResponse> weeklySchedule(Long roomId, LocalDate weekStart, String requesterEmail) {
        ensureRoomExists(roomId);
        LocalDate monday = weekStart.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
        Instant from = campusTime.startOfDay(monday);
        Instant to = campusTime.endOfDay(monday.plusDays(6));
        return confirmedBookings(roomId, from, to).stream()
                .map(booking -> ScheduleEntryResponse.from(booking, requesterEmail))
                .toList();
    }

    private List<Booking> confirmedBookings(Long roomId, Instant from, Instant to) {
        return bookingRepository.findByRoomIdAndStatusAndStartTimeLessThanAndEndTimeGreaterThanOrderByStartTime(
                roomId, BookingStatus.CONFIRMED, to, from);
    }

    private void ensureRoomExists(Long roomId) {
        if (!roomRepository.existsById(roomId)) {
            throw new ResourceNotFoundException("Room", roomId);
        }
    }
}
