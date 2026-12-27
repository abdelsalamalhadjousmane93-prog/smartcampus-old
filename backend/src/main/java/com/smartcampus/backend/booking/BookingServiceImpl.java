package com.smartcampus.backend.booking;

import com.smartcampus.backend.booking.dto.BookingResponse;
import com.smartcampus.backend.booking.dto.CreateBookingRequest;
import com.smartcampus.backend.booking.dto.RecurringBookingRequest;
import com.smartcampus.backend.booking.dto.RecurringBookingResponse;
import com.smartcampus.backend.booking.dto.SkippedOccurrence;
import com.smartcampus.backend.common.exception.ApiException;
import com.smartcampus.backend.common.exception.BookingConflictException;
import com.smartcampus.backend.common.exception.BookingRuleException;
import com.smartcampus.backend.common.exception.ErrorCode;
import com.smartcampus.backend.common.exception.ResourceNotFoundException;
import com.smartcampus.backend.config.BookingProperties;
import com.smartcampus.backend.config.CampusTime;
import com.smartcampus.backend.room.Room;
import com.smartcampus.backend.room.RoomRepository;
import com.smartcampus.backend.user.Role;
import com.smartcampus.backend.user.User;
import com.smartcampus.backend.user.UserService;
import java.time.Duration;
import java.time.Instant;
import java.time.ZonedDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class BookingServiceImpl implements BookingService {

    private final UserService userService;
    private final RoomRepository roomRepository;
    private final BookingRepository bookingRepository;
    private final BookingValidator validator;
    private final BookingProperties properties;
    private final CampusTime campusTime;

    public BookingServiceImpl(UserService userService, RoomRepository roomRepository,
                              BookingRepository bookingRepository, BookingValidator validator,
                              BookingProperties properties, CampusTime campusTime) {
        this.userService = userService;
        this.roomRepository = roomRepository;
        this.bookingRepository = bookingRepository;
        this.validator = validator;
        this.properties = properties;
        this.campusTime = campusTime;
    }

    @Override
    @Transactional
    public BookingResponse create(String userEmail, CreateBookingRequest request) {
        User user = userService.getByEmail(normalize(userEmail));
        Room room = findRoom(request.roomId());
        String purpose = cleanPurpose(request.purpose());

        validator.validate(new BookingCandidate(user, room, request.startTime(), request.endTime(), purpose, false));
        if (bookingRepository.existsConfirmedOverlap(room.getId(), request.startTime(), request.endTime())) {
            throw new BookingConflictException();
        }
        Booking booking = new Booking(room, user, request.startTime(), request.endTime(), purpose);
        return BookingResponse.from(persist(booking));
    }

    @Override
    @Transactional
    public RecurringBookingResponse createRecurring(String userEmail, RecurringBookingRequest request) {
        if (request.weeks() > properties.maxRecurringWeeks()) {
            throw new BookingRuleException(ErrorCode.VALIDATION_ERROR,
                    "A series lasts at most " + properties.maxRecurringWeeks() + " weeks");
        }
        User user = userService.getByEmail(normalize(userEmail));
        Room room = findRoom(request.roomId());
        String purpose = cleanPurpose(request.purpose());

        UUID seriesId = UUID.randomUUID();
        ZonedDateTime firstStart = request.startTime().atZone(campusTime.zone());
        ZonedDateTime firstEnd = request.endTime().atZone(campusTime.zone());

        List<BookingResponse> created = new ArrayList<>();
        List<SkippedOccurrence> skipped = new ArrayList<>();
        for (int week = 0; week < request.weeks(); week++) {
            // Zoned arithmetic keeps the local time of day across clock changes.
            Instant start = firstStart.plusWeeks(week).toInstant();
            Instant end = firstEnd.plusWeeks(week).toInstant();

            validator.validate(new BookingCandidate(user, room, start, end, purpose, week > 0));
            if (bookingRepository.existsConfirmedOverlap(room.getId(), start, end)) {
                skipped.add(new SkippedOccurrence(start, end, ErrorCode.BOOKING_CONFLICT.name()));
                continue;
            }
            Booking booking = new Booking(room, user, start, end, purpose);
            booking.setSeriesId(seriesId);
            created.add(BookingResponse.from(persist(booking)));
        }
        if (created.isEmpty()) {
            throw new BookingConflictException();
        }
        return new RecurringBookingResponse(seriesId, created, skipped);
    }

    @Override
    @Transactional
    public BookingResponse cancel(String userEmail, Long bookingId) {
        User user = userService.getByEmail(normalize(userEmail));
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking", bookingId));

        boolean owner = booking.getUser().getId().equals(user.getId());
        boolean admin = user.getRole() == Role.ADMIN;
        if (!owner && !admin) {
            throw new ApiException(ErrorCode.ACCESS_DENIED);
        }
        if (booking.getStatus() == BookingStatus.CANCELLED) {
            throw new BookingRuleException(ErrorCode.BOOKING_ALREADY_CANCELLED, "This booking is already cancelled");
        }
        if (!admin) {
            Instant deadline = booking.getStartTime().minus(Duration.ofHours(properties.cancelDeadlineHours()));
            if (campusTime.now().isAfter(deadline)) {
                throw new BookingRuleException(ErrorCode.BOOKING_CANCEL_TOO_LATE,
                        "A booking can be cancelled until " + properties.cancelDeadlineHours() + " hour(s) before it starts");
            }
        }
        booking.cancel(owner ? null : "Cancelled by an administrator");
        return BookingResponse.from(booking);
    }

    private Room findRoom(Long roomId) {
        return roomRepository.findById(roomId)
                .orElseThrow(() -> new ResourceNotFoundException("Room", roomId));
    }

    /**
     * The database exclusion constraint is the last line of defence against double booking when two requests
     * race: it is translated to the same business error as the application-level check.
     */
    private Booking persist(Booking booking) {
        try {
            return bookingRepository.saveAndFlush(booking);
        } catch (DataIntegrityViolationException e) {
            throw new BookingConflictException();
        }
    }

    private static String cleanPurpose(String purpose) {
        if (purpose == null || purpose.isBlank()) {
            return null;
        }
        return purpose.trim();
    }

    private static String normalize(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }
}
