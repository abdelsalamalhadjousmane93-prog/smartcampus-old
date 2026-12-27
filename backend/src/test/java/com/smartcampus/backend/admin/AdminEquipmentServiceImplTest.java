package com.smartcampus.backend.admin;

import static com.smartcampus.backend.admin.AdminTestData.ADMIN_EMAIL;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.smartcampus.backend.admin.dto.AdminEquipmentResponse;
import com.smartcampus.backend.admin.dto.EquipmentRequest;
import com.smartcampus.backend.common.exception.ApiException;
import com.smartcampus.backend.common.exception.ErrorCode;
import com.smartcampus.backend.room.Equipment;
import com.smartcampus.backend.room.EquipmentRepository;
import com.smartcampus.backend.room.RoomRepository;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

@ExtendWith(MockitoExtension.class)
class AdminEquipmentServiceImplTest {

    @Mock
    private EquipmentRepository equipmentRepository;
    @Mock
    private RoomRepository roomRepository;
    @Mock
    private AdminAuditService auditService;

    private AdminEquipmentServiceImpl service;

    @BeforeEach
    void setUp() {
        service = new AdminEquipmentServiceImpl(equipmentRepository, roomRepository, auditService);
    }

    private static Equipment equipment(long id, String name) {
        Equipment equipment = new Equipment(name);
        ReflectionTestUtils.setField(equipment, "id", id);
        return equipment;
    }

    @Test
    void listMergesUsageCounts() {
        when(roomRepository.countRoomsPerEquipment()).thenReturn(List.<Object[]>of(new Object[] {1L, 4L}));
        when(equipmentRepository.findAllByOrderByNameAsc())
                .thenReturn(List.of(equipment(1L, "Projector"), equipment(2L, "Whiteboard")));

        List<AdminEquipmentResponse> result = service.list();

        assertEquals(4L, result.get(0).roomCount());
        assertEquals(0L, result.get(1).roomCount());
    }

    @Test
    void createRejectsDuplicateName() {
        when(equipmentRepository.existsByNameIgnoreCase("Projector")).thenReturn(true);

        ApiException ex = assertThrows(ApiException.class,
                () -> service.create(ADMIN_EMAIL, new EquipmentRequest(" Projector ")));

        assertEquals(ErrorCode.EQUIPMENT_ALREADY_EXISTS, ex.code());
    }

    @Test
    void deleteIsRefusedWhileAssignedToRooms() {
        when(equipmentRepository.findById(1L)).thenReturn(Optional.of(equipment(1L, "Projector")));
        when(roomRepository.countByEquipmentId(1L)).thenReturn(2L);

        ApiException ex = assertThrows(ApiException.class, () -> service.delete(ADMIN_EMAIL, 1L));

        assertEquals(ErrorCode.EQUIPMENT_IN_USE, ex.code());
        verify(equipmentRepository, never()).delete(any());
    }

    @Test
    void deleteRemovesUnusedEquipmentAndAudits() {
        Equipment unused = equipment(3L, "Old");
        when(equipmentRepository.findById(3L)).thenReturn(Optional.of(unused));
        when(roomRepository.countByEquipmentId(3L)).thenReturn(0L);

        service.delete(ADMIN_EMAIL, 3L);

        verify(equipmentRepository).delete(unused);
        verify(auditService).record(ADMIN_EMAIL, AdminAction.EQUIPMENT_DELETED, "EQUIPMENT", 3L, "Old");
    }
}
