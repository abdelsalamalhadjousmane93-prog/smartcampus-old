package com.smartcampus.backend.admin;

import com.smartcampus.backend.room.Room;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.persistence.TypedQuery;
import jakarta.persistence.criteria.CriteriaBuilder;
import jakarta.persistence.criteria.CriteriaQuery;
import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Root;
import java.util.ArrayList;
import java.util.List;
import org.springframework.stereotype.Repository;

/** Dynamic, paginated search of rooms for the administration space (inactive rooms included). */
@Repository
public class AdminRoomSearchDao {

    public record SearchResult(List<Room> rooms, long total) {
    }

    @PersistenceContext
    private EntityManager entityManager;

    public SearchResult search(AdminRoomFilter filter, int page, int size) {
        CriteriaBuilder cb = entityManager.getCriteriaBuilder();

        CriteriaQuery<Room> select = cb.createQuery(Room.class);
        Root<Room> root = select.from(Room.class);
        select.select(root)
                .where(predicates(cb, root, filter).toArray(new Predicate[0]))
                .orderBy(cb.asc(cb.lower(root.<String>get("building"))), cb.asc(cb.lower(root.<String>get("name"))));
        TypedQuery<Room> query = entityManager.createQuery(select);
        query.setFirstResult(page * size);
        query.setMaxResults(size);
        List<Room> rooms = query.getResultList();

        CriteriaQuery<Long> count = cb.createQuery(Long.class);
        Root<Room> countRoot = count.from(Room.class);
        count.select(cb.count(countRoot)).where(predicates(cb, countRoot, filter).toArray(new Predicate[0]));
        return new SearchResult(rooms, entityManager.createQuery(count).getSingleResult());
    }

    private List<Predicate> predicates(CriteriaBuilder cb, Root<Room> root, AdminRoomFilter filter) {
        List<Predicate> predicates = new ArrayList<>();
        if (filter.q() != null && !filter.q().isBlank()) {
            String pattern = "%" + escapeLike(filter.q().trim().toLowerCase()) + "%";
            predicates.add(cb.or(
                    cb.like(cb.lower(root.<String>get("name")), pattern, '\\'),
                    cb.like(cb.lower(root.<String>get("building")), pattern, '\\')));
        }
        if (filter.building() != null && !filter.building().isBlank()) {
            predicates.add(cb.equal(cb.lower(root.<String>get("building")), filter.building().trim().toLowerCase()));
        }
        if (filter.type() != null) {
            predicates.add(cb.equal(root.get("type"), filter.type()));
        }
        if (filter.active() != null) {
            predicates.add(cb.equal(root.<Boolean>get("active"), filter.active()));
        }
        return predicates;
    }

    static String escapeLike(String value) {
        return value.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_");
    }
}
