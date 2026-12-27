package com.smartcampus.backend.admin.dto;

import java.util.Map;

/** Headline figures of the administrator dashboard. */
public record OverviewResponse(Rooms rooms, Users users, Bookings bookings, Security security) {

    public record Rooms(long total, long active, long inactive) {
    }

    public record Users(long total, Map<String, Long> byRole, long deactivated, long locked) {
    }

    /** {@code cancellationRate30d} is cancelled / created over the last 30 days (0 when nothing was created). */
    public record Bookings(long today, long next7Days, long upcoming, long created30d, long cancelled30d,
                           double cancellationRate30d) {
    }

    public record Security(long failedLogins24h, long lockouts24h) {
    }
}
