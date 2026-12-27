package com.smartcampus.backend.room;

import com.smartcampus.backend.booking.BookingQueryService;
import com.smartcampus.backend.booking.dto.AvailabilityResponse;
import com.smartcampus.backend.booking.dto.ScheduleEntryResponse;
import com.smartcampus.backend.common.web.PageResponse;
import com.smartcampus.backend.room.dto.RoomResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.time.LocalDate;
import java.util.List;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/rooms")
@Tag(name = "Rooms")
public class RoomController {

    private final RoomQueryService roomService;
    private final BookingQueryService bookingQueryService;

    public RoomController(RoomQueryService roomService, BookingQueryService bookingQueryService) {
        this.roomService = roomService;
        this.bookingQueryService = bookingQueryService;
    }

    @GetMapping
    public PageResponse<RoomResponse> search(
            @RequestParam(name = "minCapacity", required = false) Integer minCapacity,
            @RequestParam(name = "type", required = false) RoomType type,
            @RequestParam(name = "building", required = false) String building,
            @RequestParam(name = "q", required = false) String query,
            @RequestParam(name = "equipment", required = false) List<Long> equipmentIds,
            @RequestParam(name = "page", defaultValue = "0") int page,
            @RequestParam(name = "size", defaultValue = "10") int size) {
        RoomSearchCriteria criteria = new RoomSearchCriteria(minCapacity, type, building, query, equipmentIds);
        return roomService.search(criteria, page, size);
    }

    @GetMapping("/{id}")
    public RoomResponse get(@PathVariable("id") Long id) {
        return roomService.get(id);
    }

    @GetMapping("/{id}/availability")
    public AvailabilityResponse availability(
            @PathVariable("id") Long id,
            @RequestParam(name = "date") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return bookingQueryService.availability(id, date);
    }

    @GetMapping("/{id}/schedule")
    @PreAuthorize("hasAnyRole('STAFF', 'ADMIN')")
    public List<ScheduleEntryResponse> schedule(
            @PathVariable("id") Long id,
            @RequestParam(name = "weekStart") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate weekStart,
            @AuthenticationPrincipal Jwt jwt) {
        return bookingQueryService.weeklySchedule(id, weekStart, jwt.getSubject());
    }
}
