package com.smartcampus.backend.me;

import com.smartcampus.backend.booking.BookingRepository;
import com.smartcampus.backend.booking.BookingStatus;
import com.smartcampus.backend.config.CampusTime;
import com.smartcampus.backend.user.User;
import com.smartcampus.backend.user.UserService;
import java.time.Instant;
import java.util.Locale;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class CalendarServiceImpl implements CalendarService {

    private final UserService userService;
    private final BookingRepository bookingRepository;
    private final CampusTime campusTime;

    public CalendarServiceImpl(UserService userService, BookingRepository bookingRepository, CampusTime campusTime) {
        this.userService = userService;
        this.bookingRepository = bookingRepository;
        this.campusTime = campusTime;
    }

    @Override
    public String upcomingBookingsIcs(String userEmail) {
        User user = userService.getByEmail(userEmail.trim().toLowerCase(Locale.ROOT));
        Instant now = campusTime.now();
        return IcsCalendarWriter.write(bookingRepository
                .findByUserIdAndStatusAndEndTimeAfterOrderByStartTime(user.getId(), BookingStatus.CONFIRMED, now), now);
    }
}
