package com.smartcampus.backend.booking;

import java.time.Instant;
import java.util.List;
import org.springframework.data.jpa.repository.Query;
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

    List<Booking> findByUserIdAndStatusAndStartTimeGreaterThanEqualAndStartTimeLessThan(
            Long userId, BookingStatus status, Instant from, Instant to);

    long countByUserIdAndStatusAndStartTimeAfter(Long userId, BookingStatus status, Instant after);

    long countByRoomIdAndStatusAndEndTimeAfter(Long roomId, BookingStatus status, Instant after);

    long countByStatusAndStartTimeGreaterThanEqualAndStartTimeLessThan(BookingStatus status, Instant from, Instant to);

    long countByStatusAndEndTimeAfter(BookingStatus status, Instant after);

    long countByStatusAndCreatedAtGreaterThanEqual(BookingStatus status, Instant since);

    long countByCreatedAtGreaterThanEqual(Instant since);

    @Query("select b from Booking b join fetch b.user where b.room.id = :roomId and b.status = :status "
            + "and b.endTime > :after order by b.startTime")
    List<Booking> findUpcomingOfRoom(Long roomId, BookingStatus status, Instant after);

    /** Rows of {@code [roomId, number of upcoming confirmed bookings]} for the given rooms. */
    @Query("select b.room.id, count(b) from Booking b where b.room.id in :roomIds and b.status = :status "
            + "and b.endTime > :after group by b.room.id")
    List<Object[]> countUpcomingPerRoom(List<Long> roomIds, BookingStatus status, Instant after);

    /** Bookings of the given status intersecting [from, to), with their room loaded. */
    @Query("select b from Booking b join fetch b.room where b.status = :status "
            + "and b.startTime < :periodEnd and b.endTime > :periodStart")
    List<Booking> findIntersecting(BookingStatus status, Instant periodStart, Instant periodEnd);
}
