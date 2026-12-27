package com.smartcampus.backend.admin;

import com.smartcampus.backend.admin.dto.OccupancyResponse;
import com.smartcampus.backend.admin.dto.OverviewResponse;
import java.time.LocalDate;

/** ADM-04 and dashboard figures. */
public interface AdminStatsService {

    /** Longest period accepted by {@link #occupancy}. */
    int MAX_PERIOD_DAYS = 366;

    OverviewResponse overview();

    /** Occupancy over [from, to] (both inclusive, campus local days). */
    OccupancyResponse occupancy(LocalDate from, LocalDate to);
}
