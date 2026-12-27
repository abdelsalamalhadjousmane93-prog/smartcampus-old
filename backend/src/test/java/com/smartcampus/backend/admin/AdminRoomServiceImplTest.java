package com.smartcampus.backend.admin;

import static com.smartcampus.backend.admin.AdminTestData.ADMIN_EMAIL;
import static com.smartcampus.backend.admin.AdminTestData.campusTime;
import static com.smartcampus.backend.admin.AdminTestData.room;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.smartcampus.backend.admin.dto.AdminRoomResponse;
import com.smartcampus.backend.admin.dto.RoomRequest;
import com.smartcampus.backend.booking.BookingRepository;
import com.smartcampus.backend.booking.BookingStatus;
import com.smartcampus.backend.common.exception.ApiException;
import com.smartcampus.backend.common.exception.ErrorCode;
import com.smartcampus.backend.common.exception.ResourceNotFoundException;
import com.smartcampus.backend.room.Equipment;
import com.smartcampus.backend.room.EquipmentRepository;
import com.smartcampus.backend.room.Room;
import com.smartcampus.backend.room.RoomRepository;
import com.smartcampus.backend.room.RoomType;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class AdminRoomServiceImplTest {

    @Mock
    private RoomRepository roomRepository;
    @Mock
    private EquipmentRepository equipmentRepository;
    @Mock
    private BookingRepository bookingRepository;
    @Mock
    private AdminRoomSearchDao searchDao;
    @Mock
    private AdminAuditService auditService;

    private AdminRoomServiceImpl service;

    @BeforeEach
    void setUp() {
        service = new AdminRoomServiceImpl(roomRepository, equipmentRepository, bookingRepository, searchDao,
                auditService, campusTime());
    }

    private static RoomRequest request(String name, Set<Long> equipmentIds) {
        return new RoomRequest(name, "Building A", 1, 40, RoomType.CLASSROOM, "  Nice room ", equipmentIds);
    }

    @Test
    void createRejectsDuplicateNameInSameBuilding() {
        when(roomRepository.existsByBuildingIgnoreCaseAndNameIgnoreCase("Building A", "A101")).thenReturn(true);

        ApiException ex = assertThrows(ApiException.class, () -> service.create(ADMIN_EMAIL, request("A101", Set.of())));

        assertEquals(ErrorCode.ROOM_ALREADY_EXISTS, ex.code());
        verify(roomRepository, never()).save(any());
    }

    @Test
    void createTrimsValuesAssignsEquipmentAndAudits() {
        Equipment projector = new Equipment("Projector");
        when(roomRepository.existsByBuildingIgnoreCaseAndNameIgnoreCase("Building A", "A101")).thenReturn(false);
        when(equipmentRepository.findAllById(Set.of(1L))).thenReturn(List.of(projector));
        when(roomRepository.save(any(Room.class))).thenAnswer(invocation -> invocation.getArgument(0));

        AdminRoomResponse response = service.create(ADMIN_EMAIL, request("  A101 ", Set.of(1L)));

        assertEquals("A101", response.name());
        assertEquals("Nice room", response.description());
        assertEquals(1, response.equipment().size());
        assertTrue(response.active());
        verify(auditService).record(eq(ADMIN_EMAIL), eq(AdminAction.ROOM_CREATED), eq("ROOM"), any(), any());
    }

    @Test
    void createFailsWhenAnEquipmentDoesNotExist() {
        when(roomRepository.existsByBuildingIgnoreCaseAndNameIgnoreCase(any(), any())).thenReturn(false);
        when(equipmentRepository.findAllById(Set.of(1L, 2L))).thenReturn(List.of(new Equipment("Projector")));

        assertThrows(ResourceNotFoundException.class,
                () -> service.create(ADMIN_EMAIL, request("A101", Set.of(1L, 2L))));
    }

    @Test
    void updateChangesFieldsButKeepsUniquenessCheckExcludingItself() {
        Room existing = room(5L, "Building A", RoomType.LAB);
        when(roomRepository.findById(5L)).thenReturn(Optional.of(existing));
        when(roomRepository.existsByBuildingIgnoreCaseAndNameIgnoreCaseAndIdNot("Building A", "Renamed", 5L))
                .thenReturn(false);

        AdminRoomResponse response = service.update(ADMIN_EMAIL, 5L, request("Renamed", Set.of()));

        assertEquals("Renamed", response.name());
        assertEquals(RoomType.CLASSROOM, response.type());
        assertEquals(40, response.capacity());
        verify(auditService).record(eq(ADMIN_EMAIL), eq(AdminAction.ROOM_UPDATED), eq("ROOM"), eq(5L), any());
    }

    @Test
    void updateOfUnknownRoomIsNotFound() {
        when(roomRepository.findById(9L)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> service.update(ADMIN_EMAIL, 9L, request("X", Set.of())));
    }

    @Test
    void deactivationIsRefusedWhenUpcomingBookingsExist() {
        Room room = room(1L, "Building A", RoomType.LAB);
        when(roomRepository.findById(1L)).thenReturn(Optional.of(room));
        when(bookingRepository.countByRoomIdAndStatusAndEndTimeAfter(eq(1L), eq(BookingStatus.CONFIRMED), any()))
                .thenReturn(3L);

        ApiException ex = assertThrows(ApiException.class, () -> service.setActive(ADMIN_EMAIL, 1L, false));

        assertEquals(ErrorCode.ROOM_HAS_FUTURE_BOOKINGS, ex.code());
        assertTrue(room.isActive());
        verify(auditService, never()).record(any(), any(), any(), any(), any());
    }

    @Test
    void deactivationSucceedsWithoutUpcomingBookings() {
        Room room = room(1L, "Building A", RoomType.LAB);
        when(roomRepository.findById(1L)).thenReturn(Optional.of(room));
        when(bookingRepository.countByRoomIdAndStatusAndEndTimeAfter(eq(1L), eq(BookingStatus.CONFIRMED), any()))
                .thenReturn(0L);

        AdminRoomResponse response = service.setActive(ADMIN_EMAIL, 1L, false);

        assertFalse(response.active());
        verify(auditService).record(eq(ADMIN_EMAIL), eq(AdminAction.ROOM_DEACTIVATED), eq("ROOM"), eq(1L), any());
    }

    @Test
    void reactivationIsAlwaysAllowed() {
        Room room = room(1L, "Building A", RoomType.LAB);
        room.setActive(false);
        when(roomRepository.findById(1L)).thenReturn(Optional.of(room));
        when(bookingRepository.countByRoomIdAndStatusAndEndTimeAfter(eq(1L), eq(BookingStatus.CONFIRMED), any()))
                .thenReturn(0L);

        AdminRoomResponse response = service.setActive(ADMIN_EMAIL, 1L, true);

        assertTrue(response.active());
        verify(auditService).record(eq(ADMIN_EMAIL), eq(AdminAction.ROOM_ACTIVATED), eq("ROOM"), eq(1L), any());
    }
}
