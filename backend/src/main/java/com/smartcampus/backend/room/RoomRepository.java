package com.smartcampus.backend.room;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RoomRepository extends JpaRepository<Room, Long> {

    Page<Room> findByActiveTrue(Pageable pageable);

    boolean existsByBuildingIgnoreCaseAndNameIgnoreCase(String building, String name);
}
