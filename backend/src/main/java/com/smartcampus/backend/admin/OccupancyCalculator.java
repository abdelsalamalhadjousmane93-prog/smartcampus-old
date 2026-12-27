package com.smartcampus.backend.admin;

import com.smartcampus.backend.admin.dto.OccupancyResponse;
import com.smartcampus.backend.admin.dto.OccupancyResponse.BuildingOccupancy;
import com.smartcampus.backend.admin.dto.OccupancyResponse.DayOccupancy;
import com.smartcampus.backend.admin.dto.OccupancyResponse.HeatCell;
import com.smartcampus.backend.admin.dto.OccupancyResponse.HourBucket;
import com.smartcampus.backend.admin.dto.OccupancyResponse.RoomOccupancy;
import com.smartcampus.backend.admin.dto.OccupancyResponse.TypeOccupancy;
import com.smartcampus.backend.booking.Booking;
import com.smartcampus.backend.room.Room;
import com.smartcampus.backend.room.RoomType;
import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.ZoneId;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.EnumMap;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeMap;

/**
 * Pure computation of occupancy figures (no I/O, easy to unit test).
 * Only the time between the opening and closing hours of each campus day counts, so a rate of 1.0 means "booked for
 * the whole opening time".
 */
public final class OccupancyCalculator {

    private static final int TOP_ROOMS = 5;

    private final ZoneId zone;
    private final LocalTime opensAt;
    private final LocalTime closesAt;

    public OccupancyCalculator(ZoneId zone, LocalTime opensAt, LocalTime closesAt) {
        this.zone = zone;
        this.opensAt = opensAt;
        this.closesAt = closesAt;
    }

    /**
     * @param rooms     the rooms to report (typically the active ones); rooms of the confirmed bookings missing from
     *                  this list are added automatically so that no booked hour is lost
     * @param confirmed confirmed bookings intersecting the period
     * @param cancelled number of cancelled bookings starting in the period (shown as context)
     * @param from      first day (inclusive), campus local
     * @param to        last day (inclusive), campus local
     */
    public OccupancyResponse compute(List<Room> rooms, List<Booking> confirmed, long cancelled, LocalDate from,
                                     LocalDate to) {
        int days = (int) ChronoUnit.DAYS.between(from, to) + 1;
        double openMinutesPerDay = Duration.between(opensAt, closesAt).toMinutes();

        Map<Long, Room> roomsById = new LinkedHashMap<>();
        rooms.forEach(room -> roomsById.put(room.getId(), room));
        confirmed.forEach(b -> roomsById.putIfAbsent(b.getRoom().getId(), b.getRoom()));
        Set<Long> reportedActive = new HashSet<>();
        rooms.stream().filter(Room::isActive).forEach(room -> reportedActive.add(room.getId()));

        Map<Long, Double> minutesByRoom = new HashMap<>();
        Map<Long, Long> countByRoom = new HashMap<>();
        Map<LocalDate, Double> minutesByDay = new TreeMap<>();
        Map<LocalDate, Long> countByDay = new HashMap<>();
        double[] minutesByHour = new double[24];
        double[][] heat = new double[8][24];

        for (Booking booking : confirmed) {
            double bookedMinutes = 0;
            LocalDateTime start = LocalDateTime.ofInstant(booking.getStartTime(), zone);
            LocalDateTime end = LocalDateTime.ofInstant(booking.getEndTime(), zone);
            for (LocalDate day = start.toLocalDate(); !day.isAfter(end.toLocalDate()); day = day.plusDays(1)) {
                if (day.isBefore(from) || day.isAfter(to)) {
                    continue;
                }
                LocalDateTime windowStart = max(day.atTime(opensAt), start);
                LocalDateTime windowEnd = min(day.atTime(closesAt), end);
                if (!windowEnd.isAfter(windowStart)) {
                    continue;
                }
                double minutes = Duration.between(windowStart, windowEnd).toMinutes();
                bookedMinutes += minutes;
                minutesByDay.merge(day, minutes, Double::sum);
                spreadOverHours(day, windowStart, windowEnd, minutesByHour, heat);
            }
            if (bookedMinutes > 0) {
                minutesByRoom.merge(booking.getRoom().getId(), bookedMinutes, Double::sum);
                countByRoom.merge(booking.getRoom().getId(), 1L, Long::sum);
                LocalDate startDay = start.toLocalDate();
                if (!startDay.isBefore(from) && !startDay.isAfter(to)) {
                    countByDay.merge(startDay, 1L, Long::sum);
                }
            }
        }

        double availablePerRoom = days * openMinutesPerDay;
        List<RoomOccupancy> byRoom = new ArrayList<>();
        for (Room room : roomsById.values()) {
            double minutes = minutesByRoom.getOrDefault(room.getId(), 0.0);
            byRoom.add(new RoomOccupancy(room.getId(), room.getName(), room.getBuilding(), room.getType(),
                    room.getCapacity(), countByRoom.getOrDefault(room.getId(), 0L), hours(minutes),
                    rate(minutes, availablePerRoom)));
        }
        byRoom.sort(Comparator.comparingDouble(RoomOccupancy::rate).reversed()
                .thenComparing(RoomOccupancy::name, String.CASE_INSENSITIVE_ORDER));

        List<RoomOccupancy> top = byRoom.stream()
                .filter(r -> r.bookings() > 0)
                .sorted(Comparator.comparingLong(RoomOccupancy::bookings).reversed()
                        .thenComparing(Comparator.comparingDouble(RoomOccupancy::bookedHours).reversed())
                        .thenComparing(RoomOccupancy::name, String.CASE_INSENSITIVE_ORDER))
                .limit(TOP_ROOMS)
                .toList();

        List<BuildingOccupancy> byBuilding = groupBuildings(byRoom, availablePerRoom);
        List<TypeOccupancy> byType = groupTypes(byRoom, availablePerRoom);

        double totalMinutes = minutesByRoom.values().stream().mapToDouble(Double::doubleValue).sum();
        double totalAvailable = availablePerRoom * roomsById.size();
        long totalBookings = countByRoom.values().stream().mapToLong(Long::longValue).sum();

        List<DayOccupancy> daily = new ArrayList<>();
        double availablePerDay = openMinutesPerDay * Math.max(roomsById.size(), 1);
        for (LocalDate day = from; !day.isAfter(to); day = day.plusDays(1)) {
            double minutes = minutesByDay.getOrDefault(day, 0.0);
            daily.add(new DayOccupancy(day, countByDay.getOrDefault(day, 0L), hours(minutes),
                    rate(minutes, availablePerDay)));
        }

        List<HourBucket> byHour = new ArrayList<>();
        List<HeatCell> heatmap = new ArrayList<>();
        for (int hour = opensAt.getHour(); hour < closesAt.getHour() + (closesAt.getMinute() > 0 ? 1 : 0); hour++) {
            byHour.add(new HourBucket(hour, hours(minutesByHour[hour])));
            for (int weekday = 1; weekday <= 7; weekday++) {
                heatmap.add(new HeatCell(weekday, hour, hours(heat[weekday][hour])));
            }
        }

        return new OccupancyResponse(from, to, days, openMinutesPerDay / 60.0,
                rate(totalMinutes, totalAvailable), hours(totalMinutes), totalBookings, cancelled, byRoom, top,
                byBuilding, byType, daily, byHour, heatmap);
    }

    private static void spreadOverHours(LocalDate day, LocalDateTime start, LocalDateTime end, double[] byHour,
                                        double[][] heat) {
        int weekday = day.getDayOfWeek().getValue();
        LocalDateTime cursor = start;
        while (cursor.isBefore(end)) {
            LocalDateTime nextHour = cursor.truncatedTo(ChronoUnit.HOURS).plusHours(1);
            LocalDateTime sliceEnd = min(nextHour, end);
            double minutes = Duration.between(cursor, sliceEnd).toMinutes();
            byHour[cursor.getHour()] += minutes;
            heat[weekday][cursor.getHour()] += minutes;
            cursor = sliceEnd;
        }
    }

    private static List<BuildingOccupancy> groupBuildings(List<RoomOccupancy> rooms, double availablePerRoom) {
        Map<String, List<RoomOccupancy>> grouped = new TreeMap<>(String.CASE_INSENSITIVE_ORDER);
        rooms.forEach(r -> grouped.computeIfAbsent(r.building(), k -> new ArrayList<>()).add(r));
        return grouped.entrySet().stream().map(entry -> {
            List<RoomOccupancy> list = entry.getValue();
            double booked = list.stream().mapToDouble(RoomOccupancy::bookedHours).sum();
            return new BuildingOccupancy(entry.getKey(), list.size(),
                    list.stream().mapToLong(RoomOccupancy::bookings).sum(), round(booked),
                    rate(booked * 60, availablePerRoom * list.size()));
        }).toList();
    }

    private static List<TypeOccupancy> groupTypes(List<RoomOccupancy> rooms, double availablePerRoom) {
        Map<RoomType, List<RoomOccupancy>> grouped = new EnumMap<>(RoomType.class);
        rooms.forEach(r -> grouped.computeIfAbsent(r.type(), k -> new ArrayList<>()).add(r));
        return grouped.entrySet().stream().map(entry -> {
            List<RoomOccupancy> list = entry.getValue();
            double booked = list.stream().mapToDouble(RoomOccupancy::bookedHours).sum();
            return new TypeOccupancy(entry.getKey(), list.size(),
                    list.stream().mapToLong(RoomOccupancy::bookings).sum(), round(booked),
                    rate(booked * 60, availablePerRoom * list.size()));
        }).toList();
    }

    private static double rate(double bookedMinutes, double availableMinutes) {
        if (availableMinutes <= 0) {
            return 0;
        }
        return Math.round(Math.min(bookedMinutes / availableMinutes, 1.0) * 10000) / 10000.0;
    }

    private static double hours(double minutes) {
        return round(minutes / 60.0);
    }

    private static double round(double value) {
        return Math.round(value * 100) / 100.0;
    }

    private static LocalDateTime max(LocalDateTime a, LocalDateTime b) {
        return a.isAfter(b) ? a : b;
    }

    private static LocalDateTime min(LocalDateTime a, LocalDateTime b) {
        return a.isBefore(b) ? a : b;
    }
}
