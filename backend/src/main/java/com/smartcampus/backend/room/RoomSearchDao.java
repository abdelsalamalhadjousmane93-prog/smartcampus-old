package com.smartcampus.backend.room;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.persistence.TypedQuery;
import jakarta.persistence.criteria.CriteriaBuilder;
import jakarta.persistence.criteria.CriteriaQuery;
import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Root;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import org.springframework.stereotype.Repository;

/**
 * Dynamic search over active rooms. Only the filters actually provided become predicates,
 * which avoids the "null parameter" pitfalls of optional JPQL conditions.
 */
@Repository
public class RoomSearchDao {

    public record SearchResult(List<Room> rooms, long total) {
    }

    @PersistenceContext
    private EntityManager entityManager;

    public SearchResult search(RoomSearchCriteria criteria, int page, int size) {
        CriteriaBuilder cb = entityManager.getCriteriaBuilder();

        CriteriaQuery<Room> select = cb.createQuery(Room.class);
        Root<Room> root = select.from(Room.class);
        select.select(root)
                .where(predicates(cb, root, criteria).toArray(new Predicate[0]))
                .orderBy(cb.asc(root.get("building")), cb.asc(root.get("name")));
        TypedQuery<Room> query = entityManager.createQuery(select);
        query.setFirstResult(page * size);
        query.setMaxResults(size);
        List<Room> rooms = query.getResultList();

        CriteriaQuery<Long> count = cb.createQuery(Long.class);
        Root<Room> countRoot = count.from(Room.class);
        count.select(cb.count(countRoot))
                .where(predicates(cb, countRoot, criteria).toArray(new Predicate[0]));
        long total = entityManager.createQuery(count).getSingleResult();

        return new SearchResult(rooms, total);
    }

    private List<Predicate> predicates(CriteriaBuilder cb, Root<Room> root, RoomSearchCriteria criteria) {
        List<Predicate> predicates = new ArrayList<>();
        predicates.add(cb.isTrue(root.<Boolean>get("active")));

        if (criteria.minCapacity() != null) {
            predicates.add(cb.greaterThanOrEqualTo(root.<Integer>get("capacity"), criteria.minCapacity()));
        }
        if (criteria.type() != null) {
            predicates.add(cb.equal(root.get("type"), criteria.type()));
        }
        if (hasText(criteria.building())) {
            predicates.add(cb.equal(cb.lower(root.<String>get("building")),
                    criteria.building().trim().toLowerCase(Locale.ROOT)));
        }
        if (hasText(criteria.query())) {
            String pattern = "%" + escapeLike(criteria.query().trim().toLowerCase(Locale.ROOT)) + "%";
            predicates.add(cb.like(cb.lower(root.<String>get("name")), pattern, '\\'));
        }
        for (Long equipmentId : criteria.equipmentIdsOrEmpty()) {
            Equipment reference = entityManager.getReference(Equipment.class, equipmentId);
            predicates.add(cb.isMember(reference, root.<Set<Equipment>>get("equipment")));
        }
        return predicates;
    }

    private static boolean hasText(String value) {
        return value != null && !value.isBlank();
    }

    private static String escapeLike(String value) {
        return value.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_");
    }
}
