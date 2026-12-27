package com.smartcampus.backend.room;

import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface RoomRepository extends JpaRepository<Room, Long> {

    Page<Room> findByActiveTrue(Pageable pageable);

    boolean existsByBuildingIgnoreCaseAndNameIgnoreCase(String building, String name);

    boolean existsByBuildingIgnoreCaseAndNameIgnoreCaseAndIdNot(String building, String name, Long id);

    List<Room> findByActiveTrue();

    long countByActiveTrue();

    @Query("select distinct r.building from Room r order by r.building")
    List<String> findDistinctBuildings();

    @Query("select count(r) from Room r join r.equipment e where e.id = :equipmentId")
    long countByEquipmentId(Long equipmentId);

    /** Rows of {@code [equipmentId, number of rooms]} for every equipment assigned at least once. */
    @Query("select e.id, count(r) from Room r join r.equipment e group by e.id")
    List<Object[]> countRoomsPerEquipment();
}
