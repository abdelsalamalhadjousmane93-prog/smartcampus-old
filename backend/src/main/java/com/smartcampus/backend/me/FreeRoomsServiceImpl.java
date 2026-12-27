package com.smartcampus.backend.me;

import com.smartcampus.backend.booking.Booking;
import com.smartcampus.backend.booking.BookingRepository;
import com.smartcampus.backend.booking.BookingStatus;
import com.smartcampus.backend.booking.policy.BookingPolicyResolver;
import com.smartcampus.backend.booking.policy.BookingRules;
import com.smartcampus.backend.config.BookingProperties;
import com.smartcampus.backend.config.CampusTime;
import com.smartcampus.backend.me.dto.FreeRoomsResponse;
import com.smartcampus.backend.room.Room;
import com.smartcampus.backend.room.RoomRepository;
import com.smartcampus.backend.user.User;
import com.smartcampus.backend.user.UserService;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Locale;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class FreeRoomsServiceImpl implements FreeRoomsService {

    private static final int MAX_RESULTS = 12;

    private final UserService userService;
    private final RoomRepository roomRepository;
    private final BookingRepository bookingRepository;
    private final BookingPolicyResolver policyResolver;
    private final BookingProperties properties;
    private final CampusTime campusTime;

    public FreeRoomsServiceImpl(UserService userService, RoomRepository roomRepository,
                                BookingRepository bookingRepository, BookingPolicyResolver policyResolver,
                                BookingProperties properties, CampusTime campusTime) {
        this.userService = userService;
        this.roomRepository = roomRepository;
        this.bookingRepository = bookingRepository;
        this.policyResolver = policyResolver;
        this.properties = properties;
        this.campusTime = campusTime;
    }

    @Override
    public FreeRoomsResponse availableNow(String userEmail) {
        User user = userService.getByEmail(userEmail.trim().toLowerCase(Locale.ROOT));
        BookingRules rules = policyResolver.rulesFor(user.getRole());

        Instant now = campusTime.now();
        LocalDate today = LocalDate.ofInstant(now, campusTime.zone());
        Instant opens = today.atTime(properties.opensAtTime()).atZone(campusTime.zone()).toInstant();
        LocalTime closesAtTime = properties.closesAtTime();
        Instant closing = today.atTime(closesAtTime).atZone(campusTime.zone()).toInstant();

        if (now.isBefore(opens) || !now.isBefore(closing)) {
            return new FreeRoomsResponse(false, closing, List.of());
        }

        List<Room> candidates = roomRepository.findByActiveTrue().stream()
                .filter(room -> rules.allows(room.getType()))
                .toList();
        List<Booking> bookings = bookingRepository.findIntersecting(BookingStatus.CONFIRMED, now, closing);
        List<FreeRoomsResponse.FreeRoom> free = FreeRoomCalculator.compute(candidates, bookings, now, closing,
                Duration.ofMinutes(properties.minDurationMinutes())).stream().limit(MAX_RESULTS).toList();
        return new FreeRoomsResponse(true, closing, free);
    }
}
