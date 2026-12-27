package com.smartcampus.backend.config;

import java.time.LocalTime;
import java.time.ZoneId;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;

/** Booking rules shared by every role ({@code app.booking.*}). Opening hours are expressed in the campus time zone. */
@ConfigurationProperties(prefix = "app.booking")
public record BookingProperties(
        @DefaultValue("Africa/Casablanca") String zone,
        @DefaultValue("08:00") String opensAt,
        @DefaultValue("20:00") String closesAt,
        @DefaultValue("30") int minDurationMinutes,
        @DefaultValue("14") int maxAdvanceDays,
        @DefaultValue("8") int maxRecurringWeeks,
        @DefaultValue("1") int cancelDeadlineHours) {

    public ZoneId zoneId() {
        return ZoneId.of(zone);
    }

    public LocalTime opensAtTime() {
        return LocalTime.parse(opensAt);
    }

    public LocalTime closesAtTime() {
        return LocalTime.parse(closesAt);
    }
}
