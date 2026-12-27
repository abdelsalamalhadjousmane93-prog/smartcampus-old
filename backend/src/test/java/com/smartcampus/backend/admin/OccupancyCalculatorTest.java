package com.smartcampus.backend.admin;

import static com.smartcampus.backend.admin.AdminTestData.ZONE;
import static com.smartcampus.backend.admin.AdminTestData.local;
import static com.smartcampus.backend.admin.AdminTestData.room;
import static com.smartcampus.backend.admin.AdminTestData.user;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.smartcampus.backend.admin.dto.OccupancyResponse;
import com.smartcampus.backend.booking.Booking;
import com.smartcampus.backend.room.Room;
import com.smartcampus.backend.room.RoomType;
import com.smartcampus.backend.user.Role;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import org.junit.jupiter.api.Test;

class OccupancyCalculatorTest {

    private final OccupancyCalculator calculator =
            new OccupancyCalculator(ZONE, LocalTime.of(8, 0), LocalTime.of(20, 0));

    private final Room a1 = room(1L, "Building A", RoomType.CLASSROOM);
    private final Room b1 = room(2L, "Building B", RoomType.LAB);

    private Booking booking(Room room, int day, int sh, int sm, int eh, int em) {
        return new Booking(room, user(9L, Role.STAFF), local(day, sh, sm), local(day, eh, em), "x");
    }

    private OccupancyResponse week(List<Booking> bookings) {
        return calculator.compute(List.of(a1, b1), bookings, 0, LocalDate.of(2026, 12, 21), LocalDate.of(2026, 12, 27));
    }

    @Test
    void emptyPeriodHasZeroRate() {
        OccupancyResponse result = week(List.of());

        assertEquals(7, result.days());
        assertEquals(12.0, result.openHoursPerDay());
        assertEquals(0.0, result.overallRate());
        assertTrue(result.topRooms().isEmpty());
        assertEquals(7, result.daily().size());
    }

    @Test
    void computesRatePerRoomAndOverall() {
        OccupancyResponse result = week(List.of(booking(a1, 21, 9, 0, 11, 0), booking(b1, 22, 10, 0, 11, 30)));

        assertEquals(3.5, result.bookedHours());
        assertEquals(2, result.bookings());
        // room A: 2h over 7 days * 12h = 84h
        assertEquals(0.0238, result.byRoom().stream().filter(r -> r.roomId() == 1L).findFirst().orElseThrow().rate(), 1e-4);
        // overall: 3.5h over 2 rooms * 84h
        assertEquals(0.0208, result.overallRate(), 1e-4);
    }

    @Test
    void clipsBookingsToOpeningHours() {
        OccupancyResponse result = week(List.of(booking(a1, 22, 18, 30, 21, 0)));

        assertEquals(1.5, result.bookedHours());
    }

    @Test
    void countsOnlyTheDaysInsideThePeriod() {
        Booking spanning = new Booking(a1, user(9L, Role.STAFF), local(20, 18, 0), local(21, 10, 0), "x");

        OccupancyResponse result = week(List.of(spanning));

        // 20 Dec is outside the period; 21 Dec counts 08:00-10:00
        assertEquals(2.0, result.bookedHours());
    }

    @Test
    void topRoomsAreOrderedByNumberOfBookingsAndLimitedToFive() {
        List<Booking> bookings = List.of(
                booking(b1, 21, 9, 0, 10, 0), booking(b1, 22, 9, 0, 10, 0), booking(a1, 21, 9, 0, 10, 0));

        OccupancyResponse result = week(bookings);

        assertEquals("Room 2", result.topRooms().get(0).name());
        assertEquals(2, result.topRooms().size());
    }

    @Test
    void groupsByBuildingAndType() {
        OccupancyResponse result = week(List.of(booking(a1, 21, 9, 0, 11, 0), booking(b1, 21, 9, 0, 10, 0)));

        assertEquals(2, result.byBuilding().size());
        assertEquals(2, result.byType().size());
        assertEquals(2.0, result.byBuilding().get(0).bookedHours());
    }

    @Test
    void spreadsBookedTimeOverHoursAndWeekdays() {
        OccupancyResponse result = week(List.of(booking(a1, 21, 9, 30, 11, 0))); // Monday

        double hour9 = result.byHour().stream().filter(h -> h.hour() == 9).findFirst().orElseThrow().bookedHours();
        double hour10 = result.byHour().stream().filter(h -> h.hour() == 10).findFirst().orElseThrow().bookedHours();
        assertEquals(0.5, hour9);
        assertEquals(1.0, hour10);
        double mondayNine = result.heatmap().stream()
                .filter(c -> c.weekday() == 1 && c.hour() == 9).findFirst().orElseThrow().bookedHours();
        assertEquals(0.5, mondayNine);
        assertEquals(12, result.byHour().size());
        assertEquals(12 * 7, result.heatmap().size());
    }

    @Test
    void rateNeverExceedsOne() {
        List<Booking> overlapping = List.of(booking(a1, 21, 8, 0, 20, 0), booking(a1, 21, 8, 0, 20, 0));
        OccupancyResponse result = calculator.compute(List.of(a1), overlapping, 0, LocalDate.of(2026, 12, 21),
                LocalDate.of(2026, 12, 21));

        assertEquals(1.0, result.overallRate());
    }
}
