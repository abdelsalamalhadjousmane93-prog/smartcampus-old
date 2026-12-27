package com.smartcampus.backend.admin;

import com.smartcampus.backend.booking.Booking;
import com.smartcampus.backend.booking.BookingStatus;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.persistence.TypedQuery;
import jakarta.persistence.criteria.CriteriaBuilder;
import jakarta.persistence.criteria.CriteriaQuery;
import jakarta.persistence.criteria.JoinType;
import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Root;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import org.springframework.stereotype.Repository;

/** Dynamic search over every booking of the campus (administration space). */
@Repository
public class AdminBookingSearchDao {

    public record SearchResult(List<Booking> bookings, long total) {
    }

    /** Bounds are already converted to instants: {@code from} inclusive, {@code to} exclusive, on the start time. */
    public record Criteria(Long roomId, Long userId, String q, BookingStatus status, Instant from, Instant to) {
    }

    @PersistenceContext
    private EntityManager entityManager;

    public SearchResult search(Criteria criteria, int page, int size) {
        CriteriaBuilder cb = entityManager.getCriteriaBuilder();

        CriteriaQuery<Booking> select = cb.createQuery(Booking.class);
        Root<Booking> root = select.from(Booking.class);
        root.fetch("room", JoinType.INNER);
        root.fetch("user", JoinType.INNER);
        select.select(root)
                .where(predicates(cb, root, criteria).toArray(new Predicate[0]))
                .orderBy(cb.desc(root.get("startTime")), cb.desc(root.get("id")));
        TypedQuery<Booking> query = entityManager.createQuery(select);
        query.setFirstResult(page * size);
        query.setMaxResults(size);
        List<Booking> bookings = query.getResultList();

        CriteriaQuery<Long> count = cb.createQuery(Long.class);
        Root<Booking> countRoot = count.from(Booking.class);
        count.select(cb.count(countRoot)).where(predicates(cb, countRoot, criteria).toArray(new Predicate[0]));
        return new SearchResult(bookings, entityManager.createQuery(count).getSingleResult());
    }

    private List<Predicate> predicates(CriteriaBuilder cb, Root<Booking> root, Criteria c) {
        List<Predicate> predicates = new ArrayList<>();
        if (c.roomId() != null) {
            predicates.add(cb.equal(root.get("room").get("id"), c.roomId()));
        }
        if (c.userId() != null) {
            predicates.add(cb.equal(root.get("user").get("id"), c.userId()));
        }
        if (c.q() != null && !c.q().isBlank()) {
            String pattern = "%" + AdminRoomSearchDao.escapeLike(c.q().trim().toLowerCase()) + "%";
            predicates.add(cb.or(
                    cb.like(cb.lower(root.get("user").<String>get("email")), pattern, '\\'),
                    cb.like(cb.lower(root.get("user").<String>get("lastName")), pattern, '\\'),
                    cb.like(cb.lower(root.get("user").<String>get("firstName")), pattern, '\\'),
                    cb.like(cb.lower(root.get("room").<String>get("name")), pattern, '\\')));
        }
        if (c.status() != null) {
            predicates.add(cb.equal(root.get("status"), c.status()));
        }
        if (c.from() != null) {
            predicates.add(cb.greaterThanOrEqualTo(root.<Instant>get("startTime"), c.from()));
        }
        if (c.to() != null) {
            predicates.add(cb.lessThan(root.<Instant>get("startTime"), c.to()));
        }
        return predicates;
    }
}
