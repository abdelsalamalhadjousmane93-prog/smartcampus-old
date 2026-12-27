package com.smartcampus.backend.booking;

import com.smartcampus.backend.booking.dto.BookingResponse;
import com.smartcampus.backend.booking.dto.CreateBookingRequest;
import com.smartcampus.backend.booking.dto.RecurringBookingRequest;
import com.smartcampus.backend.booking.dto.RecurringBookingResponse;
import com.smartcampus.backend.common.web.PageResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.time.LocalDate;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/bookings")
@Tag(name = "Bookings")
public class BookingController {

    private final BookingService bookingService;
    private final BookingQueryService queryService;

    public BookingController(BookingService bookingService, BookingQueryService queryService) {
        this.bookingService = bookingService;
        this.queryService = queryService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public BookingResponse create(@Valid @RequestBody CreateBookingRequest request, @AuthenticationPrincipal Jwt jwt) {
        return bookingService.create(jwt.getSubject(), request);
    }

    @PostMapping("/recurring")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAnyRole('STAFF', 'ADMIN')")
    public RecurringBookingResponse createRecurring(@Valid @RequestBody RecurringBookingRequest request,
                                                    @AuthenticationPrincipal Jwt jwt) {
        return bookingService.createRecurring(jwt.getSubject(), request);
    }

    @GetMapping("/me")
    public PageResponse<BookingResponse> myBookings(
            @RequestParam(name = "status", required = false) BookingStatus status,
            @RequestParam(name = "roomId", required = false) Long roomId,
            @RequestParam(name = "from", required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(name = "to", required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(name = "scope", required = false) BookingScope scope,
            @RequestParam(name = "page", defaultValue = "0") int page,
            @RequestParam(name = "size", defaultValue = "10") int size,
            @AuthenticationPrincipal Jwt jwt) {
        return queryService.myBookings(jwt.getSubject(), new BookingFilter(status, roomId, from, to, scope), page, size);
    }

    @PatchMapping("/{id}/cancel")
    public BookingResponse cancel(@PathVariable("id") Long id, @AuthenticationPrincipal Jwt jwt) {
        return bookingService.cancel(jwt.getSubject(), id);
    }
}
