package com.smartcampus.backend.admin;

import com.smartcampus.backend.admin.dto.AdminRoomResponse;
import com.smartcampus.backend.admin.dto.RoomRequest;
import com.smartcampus.backend.admin.dto.RoomStatusRequest;
import com.smartcampus.backend.booking.dto.BookingResponse;
import com.smartcampus.backend.common.web.PageResponse;
import com.smartcampus.backend.room.RoomType;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/admin/rooms")
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "Admin - Rooms")
public class AdminRoomController {

    private final AdminRoomService service;

    public AdminRoomController(AdminRoomService service) {
        this.service = service;
    }

    @GetMapping
    public PageResponse<AdminRoomResponse> search(
            @RequestParam(name = "q", required = false) String q,
            @RequestParam(name = "building", required = false) String building,
            @RequestParam(name = "type", required = false) RoomType type,
            @RequestParam(name = "active", required = false) Boolean active,
            @RequestParam(name = "page", defaultValue = "0") int page,
            @RequestParam(name = "size", defaultValue = "10") int size) {
        return service.search(new AdminRoomFilter(q, building, type, active), page, size);
    }

    @GetMapping("/buildings")
    public List<String> buildings() {
        return service.buildings();
    }

    @GetMapping("/{id}")
    public AdminRoomResponse get(@PathVariable("id") Long id) {
        return service.get(id);
    }

    @GetMapping("/{id}/upcoming-bookings")
    public List<BookingResponse> upcomingBookings(@PathVariable("id") Long id) {
        return service.upcomingBookings(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public AdminRoomResponse create(@Valid @RequestBody RoomRequest request, @AuthenticationPrincipal Jwt jwt) {
        return service.create(jwt.getSubject(), request);
    }

    @PutMapping("/{id}")
    public AdminRoomResponse update(@PathVariable("id") Long id, @Valid @RequestBody RoomRequest request,
                                    @AuthenticationPrincipal Jwt jwt) {
        return service.update(jwt.getSubject(), id, request);
    }

    @PatchMapping("/{id}/status")
    public AdminRoomResponse setStatus(@PathVariable("id") Long id, @RequestBody RoomStatusRequest request,
                                       @AuthenticationPrincipal Jwt jwt) {
        return service.setActive(jwt.getSubject(), id, request.active());
    }
}
