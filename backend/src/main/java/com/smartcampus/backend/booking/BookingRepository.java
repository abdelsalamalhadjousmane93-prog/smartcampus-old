package com.smartcampus.backend.booking;

import java.time.Instant;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    /** Low-level derived query: a booking overlaps when it starts before {@code end} and ends after {@code start}. */
    boolean existsByRoomIdAndStatusAndStartTimeLessThanAndEndTimeGreaterThan(
            Long roomId, BookingStatus status, Instant end, Instant start);

    default boolean existsConfirmedOverlap(Long roomId, Instant start, Instant end) {
        return existsByRoomIdAndStatusAndStartTimeLessThanAndEndTimeGreaterThan(
                roomId, BookingStatus.CONFIRMED, end, start);
    }

    /** Confirmed bookings of a room intersecting the interval [start, end), used for availability grids. */
    List<Booking> findByRoomIdAndStatusAndStartTimeLessThanAndEndTimeGreaterThanOrderByStartTime(
            Long roomId, BookingStatus status, Instant end, Instant start);

    List<Booking> findByUserIdAndStatusAndEndTimeAfterOrderByStartTime(
            Long userId, BookingStatus status, Instant after);

    long countByUserIdAndStatusAndStartTimeAfter(Long userId, BookingStatus status, Instant after);
}
