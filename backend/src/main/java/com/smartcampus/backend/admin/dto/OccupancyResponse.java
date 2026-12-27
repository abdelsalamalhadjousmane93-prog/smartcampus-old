package com.smartcampus.backend.admin.dto;

import com.smartcampus.backend.room.RoomType;
import java.time.LocalDate;
import java.util.List;

/**
 * Occupancy statistics of a period. A rate is {@code booked hours / bookable hours} (opening hours of the campus),
 * between 0 and 1.
 */
public record OccupancyResponse(
        LocalDate from,
        LocalDate to,
        int days,
        double openHoursPerDay,
        double overallRate,
        double bookedHours,
        long bookings,
        long cancelledBookings,
        List<RoomOccupancy> byRoom,
        List<RoomOccupancy> topRooms,
        List<BuildingOccupancy> byBuilding,
        List<TypeOccupancy> byType,
        List<DayOccupancy> daily,
        List<HourBucket> byHour,
        List<HeatCell> heatmap) {

    public record RoomOccupancy(Long roomId, String name, String building, RoomType type, int capacity, long bookings,
                                double bookedHours, double rate) {
    }

    public record BuildingOccupancy(String building, int rooms, long bookings, double bookedHours, double rate) {
    }

    public record TypeOccupancy(RoomType type, int rooms, long bookings, double bookedHours, double rate) {
    }

    public record DayOccupancy(LocalDate date, long bookings, double bookedHours, double rate) {
    }

    /** Booked hours falling in the hour of day {@code hour} (0-23), summed over the period. */
    public record HourBucket(int hour, double bookedHours) {
    }

    /** {@code weekday}: 1 = Monday ... 7 = Sunday. */
    public record HeatCell(int weekday, int hour, double bookedHours) {
    }
}
