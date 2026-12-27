package com.smartcampus.backend.admin;

import com.smartcampus.backend.admin.dto.OccupancyResponse;
import com.smartcampus.backend.admin.dto.OverviewResponse;
import com.smartcampus.backend.config.CampusTime;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.time.LocalDate;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/admin/stats")
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "Admin - Statistics")
public class AdminStatsController {

    private final AdminStatsService service;
    private final CampusTime campusTime;

    public AdminStatsController(AdminStatsService service, CampusTime campusTime) {
        this.service = service;
        this.campusTime = campusTime;
    }

    @GetMapping("/overview")
    public OverviewResponse overview() {
        return service.overview();
    }

    /** Defaults to the last 30 days (today included) when no period is given. */
    @GetMapping("/occupancy")
    public OccupancyResponse occupancy(
            @RequestParam(name = "from", required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(name = "to", required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        LocalDate today = LocalDate.ofInstant(campusTime.now(), campusTime.zone());
        LocalDate end = to != null ? to : today;
        LocalDate start = from != null ? from : end.minusDays(29);
        return service.occupancy(start, end);
    }
}
