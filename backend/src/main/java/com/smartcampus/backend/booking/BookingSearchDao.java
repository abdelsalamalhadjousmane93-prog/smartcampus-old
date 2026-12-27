package com.smartcampus.backend.booking;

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

/** Dynamic, paginated search of the bookings of one user (only the provided filters become predicates). */
@Repository
public class BookingSearchDao {

    public record SearchResult(List<Booking> bookings, long total) {
    }

    @PersistenceContext
    private EntityManager entityManager;

    /**
     * @param from inclusive lower bound on the start time, or null
     * @param to   exclusive upper bound on the start time, or null
     */
    public SearchResult findForUser(Long userId, BookingStatus status, Long roomId, Instant from, Instant to,
                                    BookingScope scope, Instant now, int page, int size) {
        CriteriaBuilder cb = entityManager.getCriteriaBuilder();

        CriteriaQuery<Booking> select = cb.createQuery(Booking.class);
        Root<Booking> root = select.from(Booking.class);
        root.fetch("room", JoinType.INNER);
        select.select(root)
                .where(predicates(cb, root, userId, status, roomId, from, to, scope, now).toArray(new Predicate[0]))
                .orderBy(scope == BookingScope.UPCOMING ? cb.asc(root.get("startTime")) : cb.desc(root.get("startTime")));
        TypedQuery<Booking> query = entityManager.createQuery(select);
        query.setFirstResult(page * size);
        query.setMaxResults(size);
        List<Booking> bookings = query.getResultList();

        CriteriaQuery<Long> count = cb.createQuery(Long.class);
        Root<Booking> countRoot = count.from(Booking.class);
        count.select(cb.count(countRoot))
                .where(predicates(cb, countRoot, userId, status, roomId, from, to, scope, now).toArray(new Predicate[0]));
        long total = entityManager.createQuery(count).getSingleResult();

        return new SearchResult(bookings, total);
    }

    private List<Predicate> predicates(CriteriaBuilder cb, Root<Booking> root, Long userId, BookingStatus status,
                                       Long roomId, Instant from, Instant to, BookingScope scope, Instant now) {
        List<Predicate> predicates = new ArrayList<>();
        predicates.add(cb.equal(root.get("user").get("id"), userId));
        if (status != null) {
            predicates.add(cb.equal(root.get("status"), status));
        }
        if (roomId != null) {
            predicates.add(cb.equal(root.get("room").get("id"), roomId));
        }
        if (from != null) {
            predicates.add(cb.greaterThanOrEqualTo(root.<Instant>get("startTime"), from));
        }
        if (to != null) {
            predicates.add(cb.lessThan(root.<Instant>get("startTime"), to));
        }
        if (scope == BookingScope.UPCOMING) {
            predicates.add(cb.equal(root.get("status"), BookingStatus.CONFIRMED));
            predicates.add(cb.greaterThan(root.<Instant>get("endTime"), now));
        } else if (scope == BookingScope.PAST) {
            predicates.add(cb.or(
                    cb.equal(root.get("status"), BookingStatus.CANCELLED),
                    cb.lessThanOrEqualTo(root.<Instant>get("endTime"), now)));
        }
        return predicates;
    }
}
