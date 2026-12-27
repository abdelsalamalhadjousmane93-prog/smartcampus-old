package com.smartcampus.backend.me;

public interface CalendarService {

    /** iCalendar document with the upcoming confirmed bookings of the user. */
    String upcomingBookingsIcs(String userEmail);
}
