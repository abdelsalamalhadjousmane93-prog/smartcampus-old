package com.smartcampus.backend.me;

import com.smartcampus.backend.me.dto.FreeRoomsResponse;
import com.smartcampus.backend.me.dto.MySummaryResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.nio.charset.StandardCharsets;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Personal endpoints available to every signed-in user (student home, free rooms, calendar export). */
@RestController
@RequestMapping("/me")
@Tag(name = "Me")
public class MeController {

    private final MySummaryService summaryService;
    private final FreeRoomsService freeRoomsService;
    private final CalendarService calendarService;

    public MeController(MySummaryService summaryService, FreeRoomsService freeRoomsService,
                        CalendarService calendarService) {
        this.summaryService = summaryService;
        this.freeRoomsService = freeRoomsService;
        this.calendarService = calendarService;
    }

    @GetMapping("/summary")
    public MySummaryResponse summary(@AuthenticationPrincipal Jwt jwt) {
        return summaryService.summary(jwt.getSubject());
    }

    @GetMapping("/free-rooms")
    public FreeRoomsResponse freeRooms(@AuthenticationPrincipal Jwt jwt) {
        return freeRoomsService.availableNow(jwt.getSubject());
    }

    @GetMapping("/calendar.ics")
    public ResponseEntity<byte[]> calendar(@AuthenticationPrincipal Jwt jwt) {
        byte[] body = calendarService.upcomingBookingsIcs(jwt.getSubject()).getBytes(StandardCharsets.UTF_8);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        ContentDisposition.attachment().filename("smartcampus-bookings.ics").build().toString())
                .contentType(new MediaType("text", "calendar", StandardCharsets.UTF_8))
                .body(body);
    }
}
