package com.smartcampus.backend.me;

import com.smartcampus.backend.booking.Booking;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;

/** Builds an iCalendar (RFC 5545) document so bookings can be imported in Google/Apple/Outlook calendars. */
final class IcsCalendarWriter {

    private static final DateTimeFormatter UTC = DateTimeFormatter.ofPattern("yyyyMMdd'T'HHmmss'Z'").withZone(ZoneOffset.UTC);
    private static final int MAX_OCTETS = 75;

    private IcsCalendarWriter() {
    }

    static String write(List<Booking> bookings, Instant stamp) {
        List<String> lines = new ArrayList<>();
        lines.add("BEGIN:VCALENDAR");
        lines.add("VERSION:2.0");
        lines.add("PRODID:-//SmartCampus//ENSA Khouribga//EN");
        lines.add("CALSCALE:GREGORIAN");
        lines.add("X-WR-CALNAME:SmartCampus bookings");
        for (Booking booking : bookings) {
            String title = booking.getPurpose() == null || booking.getPurpose().isBlank()
                    ? booking.getRoom().getName()
                    : booking.getPurpose() + " - " + booking.getRoom().getName();
            lines.add("BEGIN:VEVENT");
            lines.add("UID:booking-" + booking.getId() + "@smartcampus.usms.ac.ma");
            lines.add("DTSTAMP:" + UTC.format(stamp));
            lines.add("DTSTART:" + UTC.format(booking.getStartTime()));
            lines.add("DTEND:" + UTC.format(booking.getEndTime()));
            lines.add("SUMMARY:" + escape(title));
            lines.add("LOCATION:" + escape(booking.getRoom().getName() + ", " + booking.getRoom().getBuilding()));
            lines.add("STATUS:CONFIRMED");
            lines.add("END:VEVENT");
        }
        lines.add("END:VCALENDAR");

        StringBuilder out = new StringBuilder();
        for (String line : lines) {
            out.append(fold(line)).append("\r\n");
        }
        return out.toString();
    }

    /** Escapes the characters that have a meaning in iCalendar text values. */
    static String escape(String text) {
        return text.replace("\\", "\\\\").replace(";", "\\;").replace(",", "\\,")
                .replace("\r\n", "\\n").replace("\n", "\\n").replace("\r", "\\n");
    }

    /** Lines are limited to 75 octets; continuation lines start with one space. Never splits a character. */
    static String fold(String line) {
        StringBuilder out = new StringBuilder();
        int octets = 0;
        for (int i = 0; i < line.length(); ) {
            int codePoint = line.codePointAt(i);
            String ch = new String(Character.toChars(codePoint));
            int size = ch.getBytes(StandardCharsets.UTF_8).length;
            if (octets + size > MAX_OCTETS) {
                out.append("\r\n ");
                octets = 1;
            }
            out.append(ch);
            octets += size;
            i += Character.charCount(codePoint);
        }
        return out.toString();
    }
}
