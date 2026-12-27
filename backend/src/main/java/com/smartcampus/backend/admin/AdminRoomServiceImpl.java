package com.smartcampus.backend.admin;

import com.smartcampus.backend.admin.dto.AdminRoomResponse;
import com.smartcampus.backend.admin.dto.RoomRequest;
import com.smartcampus.backend.booking.BookingRepository;
import com.smartcampus.backend.booking.BookingStatus;
import com.smartcampus.backend.booking.dto.BookingResponse;
import com.smartcampus.backend.common.exception.ApiException;
import com.smartcampus.backend.common.exception.ErrorCode;
import com.smartcampus.backend.common.exception.ResourceNotFoundException;
import com.smartcampus.backend.common.web.PageResponse;
import com.smartcampus.backend.config.CampusTime;
import com.smartcampus.backend.room.Equipment;
import com.smartcampus.backend.room.EquipmentRepository;
import com.smartcampus.backend.room.Room;
import com.smartcampus.backend.room.RoomRepository;
import java.time.Instant;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class AdminRoomServiceImpl implements AdminRoomService {

    private final RoomRepository roomRepository;
    private final EquipmentRepository equipmentRepository;
    private final BookingRepository bookingRepository;
    private final AdminRoomSearchDao searchDao;
    private final AdminAuditService auditService;
    private final CampusTime campusTime;

    public AdminRoomServiceImpl(RoomRepository roomRepository, EquipmentRepository equipmentRepository,
                                BookingRepository bookingRepository, AdminRoomSearchDao searchDao,
                                AdminAuditService auditService, CampusTime campusTime) {
        this.roomRepository = roomRepository;
        this.equipmentRepository = equipmentRepository;
        this.bookingRepository = bookingRepository;
        this.searchDao = searchDao;
        this.auditService = auditService;
        this.campusTime = campusTime;
    }

    @Override
    public PageResponse<AdminRoomResponse> search(AdminRoomFilter filter, int page, int size) {
        AdminRoomSearchDao.SearchResult result = searchDao.search(filter, Math.max(page, 0), clampSize(size));
        Map<Long, Long> upcoming = upcomingCounts(result.rooms());
        List<AdminRoomResponse> content = result.rooms().stream()
                .map(room -> AdminRoomResponse.from(room, upcoming.getOrDefault(room.getId(), 0L)))
                .toList();
        return PageResponse.of(content, Math.max(page, 0), clampSize(size), result.total());
    }

    @Override
    public AdminRoomResponse get(Long id) {
        Room room = find(id);
        return AdminRoomResponse.from(room, countUpcoming(room.getId()));
    }

    @Override
    @Transactional
    public AdminRoomResponse create(String adminEmail, RoomRequest request) {
        String name = request.name().trim();
        String building = request.building().trim();
        if (roomRepository.existsByBuildingIgnoreCaseAndNameIgnoreCase(building, name)) {
            throw new ApiException(ErrorCode.ROOM_ALREADY_EXISTS);
        }
        Room room = new Room(name, building, request.floor(), request.capacity(), request.type(),
                normalize(request.description()));
        room.replaceEquipment(resolveEquipment(request.equipmentIds()));
        Room saved = roomRepository.save(room);
        auditService.record(adminEmail, AdminAction.ROOM_CREATED, "ROOM", saved.getId(), building + " / " + name);
        return AdminRoomResponse.from(saved, 0);
    }

    @Override
    @Transactional
    public AdminRoomResponse update(String adminEmail, Long id, RoomRequest request) {
        Room room = find(id);
        String name = request.name().trim();
        String building = request.building().trim();
        if (roomRepository.existsByBuildingIgnoreCaseAndNameIgnoreCaseAndIdNot(building, name, id)) {
            throw new ApiException(ErrorCode.ROOM_ALREADY_EXISTS);
        }
        room.update(name, building, request.floor(), request.capacity(), request.type(),
                normalize(request.description()));
        room.replaceEquipment(resolveEquipment(request.equipmentIds()));
        auditService.record(adminEmail, AdminAction.ROOM_UPDATED, "ROOM", id, building + " / " + name);
        return AdminRoomResponse.from(room, countUpcoming(id));
    }

    @Override
    @Transactional
    public AdminRoomResponse setActive(String adminEmail, Long id, boolean active) {
        Room room = find(id);
        long upcoming = countUpcoming(id);
        if (!active && room.isActive() && upcoming > 0) {
            throw new ApiException(ErrorCode.ROOM_HAS_FUTURE_BOOKINGS,
                    "This room has " + upcoming + " upcoming booking(s); cancel them before deactivating it");
        }
        if (room.isActive() != active) {
            room.setActive(active);
            auditService.record(adminEmail, active ? AdminAction.ROOM_ACTIVATED : AdminAction.ROOM_DEACTIVATED,
                    "ROOM", id, room.getBuilding() + " / " + room.getName());
        }
        return AdminRoomResponse.from(room, upcoming);
    }

    @Override
    public List<BookingResponse> upcomingBookings(Long id) {
        find(id);
        return bookingRepository.findUpcomingOfRoom(id, BookingStatus.CONFIRMED, campusTime.now()).stream()
                .map(BookingResponse::from)
                .toList();
    }

    @Override
    public List<String> buildings() {
        return roomRepository.findDistinctBuildings();
    }

    private Room find(Long id) {
        return roomRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Room", id));
    }

    private long countUpcoming(Long roomId) {
        return bookingRepository.countByRoomIdAndStatusAndEndTimeAfter(roomId, BookingStatus.CONFIRMED,
                campusTime.now());
    }

    private Map<Long, Long> upcomingCounts(List<Room> rooms) {
        Map<Long, Long> counts = new HashMap<>();
        if (rooms.isEmpty()) {
            return counts;
        }
        Instant now = campusTime.now();
        List<Long> ids = rooms.stream().map(Room::getId).toList();
        for (Object[] row : bookingRepository.countUpcomingPerRoom(ids, BookingStatus.CONFIRMED, now)) {
            counts.put((Long) row[0], ((Number) row[1]).longValue());
        }
        return counts;
    }

    private Set<Equipment> resolveEquipment(Set<Long> ids) {
        if (ids == null || ids.isEmpty()) {
            return new HashSet<>();
        }
        List<Equipment> found = equipmentRepository.findAllById(ids);
        if (found.size() != ids.size()) {
            throw new ResourceNotFoundException("Equipment", ids);
        }
        return new HashSet<>(found);
    }

    private static String normalize(String description) {
        return description == null || description.isBlank() ? null : description.trim();
    }

    private static int clampSize(int size) {
        return Math.min(Math.max(size, 1), 100);
    }
}
