package com.smartcampus.backend.room;

import com.smartcampus.backend.common.exception.ResourceNotFoundException;
import com.smartcampus.backend.common.web.PageResponse;
import com.smartcampus.backend.room.dto.EquipmentResponse;
import com.smartcampus.backend.room.dto.RoomResponse;
import java.util.Comparator;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class RoomQueryServiceImpl implements RoomQueryService {

    private static final int MAX_PAGE_SIZE = 50;

    private final RoomSearchDao searchDao;
    private final RoomRepository roomRepository;
    private final EquipmentRepository equipmentRepository;

    public RoomQueryServiceImpl(RoomSearchDao searchDao, RoomRepository roomRepository,
                                EquipmentRepository equipmentRepository) {
        this.searchDao = searchDao;
        this.roomRepository = roomRepository;
        this.equipmentRepository = equipmentRepository;
    }

    @Override
    public PageResponse<RoomResponse> search(RoomSearchCriteria criteria, int page, int size) {
        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), MAX_PAGE_SIZE);
        RoomSearchDao.SearchResult result = searchDao.search(criteria, safePage, safeSize);
        List<RoomResponse> content = result.rooms().stream().map(RoomResponse::from).toList();
        return PageResponse.of(content, safePage, safeSize, result.total());
    }

    @Override
    public RoomResponse get(Long id) {
        return roomRepository.findById(id)
                .filter(Room::isActive)
                .map(RoomResponse::from)
                .orElseThrow(() -> new ResourceNotFoundException("Room", id));
    }

    @Override
    public List<EquipmentResponse> listEquipment() {
        return equipmentRepository.findAll().stream()
                .sorted(Comparator.comparing(Equipment::getName))
                .map(EquipmentResponse::from)
                .toList();
    }
}
