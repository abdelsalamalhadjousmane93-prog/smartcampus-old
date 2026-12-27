package com.smartcampus.backend.me;

import static com.smartcampus.backend.me.MeTestData.NOW;
import static com.smartcampus.backend.me.MeTestData.booking;
import static com.smartcampus.backend.me.MeTestData.local;
import static com.smartcampus.backend.me.MeTestData.room;
import static com.smartcampus.backend.me.MeTestData.user;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.smartcampus.backend.room.RoomType;
import com.smartcampus.backend.user.Role;
import java.util.List;
import org.junit.jupiter.api.Test;

class IcsCalendarWriterTest {

    @Test
    void writesOneEventPerBookingInUtc() {
        var booking = booking(7L, room(1L, "Study Room 1", RoomType.STUDY_ROOM), user(2L, Role.STUDENT),
                local(22, 10, 0), local(22, 12, 0), "Revision, exam; chapter 3");

        String ics = IcsCalendarWriter.write(List.of(booking), NOW);

        assertTrue(ics.startsWith("BEGIN:VCALENDAR\r\n"));
        assertTrue(ics.contains("UID:booking-7@smartcampus.usms.ac.ma\r\n"));
        assertTrue(ics.contains("DTSTART:20261222T090000Z\r\n"));
        assertTrue(ics.contains("DTEND:20261222T110000Z\r\n"));
        assertTrue(ics.contains("SUMMARY:Revision\\, exam\\; chapter 3 - Study Room 1\r\n"));
        assertTrue(ics.endsWith("END:VCALENDAR\r\n"));
    }

    @Test
    void anEmptyListStillProducesAValidCalendar() {
        String ics = IcsCalendarWriter.write(List.of(), NOW);

        assertTrue(ics.contains("BEGIN:VCALENDAR") && ics.contains("END:VCALENDAR"));
        assertTrue(!ics.contains("BEGIN:VEVENT"));
    }

    @Test
    void escapesSpecialCharacters() {
        assertEquals("a\\\\b\\;c\\,d\\ne", IcsCalendarWriter.escape("a\\b;c,d\ne"));
    }

    @Test
    void foldsLongLinesAtSeventyFiveOctetsWithoutSplittingCharacters() {
        String folded = IcsCalendarWriter.fold("SUMMARY:" + "é".repeat(100));

        for (String physical : folded.split("\r\n")) {
            assertTrue(physical.getBytes(java.nio.charset.StandardCharsets.UTF_8).length <= 75);
        }
        assertEquals("SUMMARY:" + "é".repeat(100), folded.replace("\r\n ", ""));
    }
}
