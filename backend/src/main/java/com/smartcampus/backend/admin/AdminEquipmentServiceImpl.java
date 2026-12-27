package com.smartcampus.backend.admin;

import com.smartcampus.backend.admin.dto.AdminEquipmentResponse;
import com.smartcampus.backend.admin.dto.EquipmentRequest;
import com.smartcampus.backend.common.exception.ApiException;
import com.smartcampus.backend.common.exception.ErrorCode;
import com.smartcampus.backend.common.exception.ResourceNotFoundException;
import com.smartcampus.backend.room.Equipment;
import com.smartcampus.backend.room.EquipmentRepository;
import com.smartcampus.backend.room.RoomRepository;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class AdminEquipmentServiceImpl implements AdminEquipmentService {

    private final EquipmentRepository equipmentRepository;
    private final RoomRepository roomRepository;
    private final AdminAuditService auditService;

    public AdminEquipmentServiceImpl(EquipmentRepository equipmentRepository, RoomRepository roomRepository,
                                     AdminAuditService auditService) {
        this.equipmentRepository = equipmentRepository;
        this.roomRepository = roomRepository;
        this.auditService = auditService;
    }

    @Override
    public List<AdminEquipmentResponse> list() {
        Map<Long, Long> usage = new HashMap<>();
        for (Object[] row : roomRepository.countRoomsPerEquipment()) {
            usage.put((Long) row[0], ((Number) row[1]).longValue());
        }
        return equipmentRepository.findAllByOrderByNameAsc().stream()
                .map(e -> new AdminEquipmentResponse(e.getId(), e.getName(), usage.getOrDefault(e.getId(), 0L)))
                .toList();
    }

    @Override
    @Transactional
    public AdminEquipmentResponse create(String adminEmail, EquipmentRequest request) {
        String name = request.name().trim();
        if (equipmentRepository.existsByNameIgnoreCase(name)) {
            throw new ApiException(ErrorCode.EQUIPMENT_ALREADY_EXISTS);
        }
        Equipment saved = equipmentRepository.save(new Equipment(name));
        auditService.record(adminEmail, AdminAction.EQUIPMENT_CREATED, "EQUIPMENT", saved.getId(), name);
        return new AdminEquipmentResponse(saved.getId(), saved.getName(), 0);
    }

    @Override
    @Transactional
    public AdminEquipmentResponse rename(String adminEmail, Long id, EquipmentRequest request) {
        Equipment equipment = find(id);
        String name = request.name().trim();
        if (equipmentRepository.existsByNameIgnoreCaseAndIdNot(name, id)) {
            throw new ApiException(ErrorCode.EQUIPMENT_ALREADY_EXISTS);
        }
        String previous = equipment.getName();
        equipment.setName(name);
        auditService.record(adminEmail, AdminAction.EQUIPMENT_RENAMED, "EQUIPMENT", id, previous + " -> " + name);
        return new AdminEquipmentResponse(id, name, roomRepository.countByEquipmentId(id));
    }

    @Override
    @Transactional
    public void delete(String adminEmail, Long id) {
        Equipment equipment = find(id);
        if (roomRepository.countByEquipmentId(id) > 0) {
            throw new ApiException(ErrorCode.EQUIPMENT_IN_USE);
        }
        equipmentRepository.delete(equipment);
        auditService.record(adminEmail, AdminAction.EQUIPMENT_DELETED, "EQUIPMENT", id, equipment.getName());
    }

    private Equipment find(Long id) {
        return equipmentRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Equipment", id));
    }
}
