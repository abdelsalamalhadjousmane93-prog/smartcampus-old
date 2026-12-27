package com.smartcampus.backend.config;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import org.springframework.stereotype.Component;

/** Time helpers expressed in the campus time zone (opening hours and "days" are local concepts). */
@Component
public class CampusTime {

    private final Clock clock;
    private final ZoneId zone;

    public CampusTime(Clock clock, BookingProperties properties) {
        this.clock = clock;
        this.zone = properties.zoneId();
    }

    public ZoneId zone() {
        return zone;
    }

    public Instant now() {
        return clock.instant();
    }

    public Instant startOfDay(LocalDate date) {
        return date.atStartOfDay(zone).toInstant();
    }

    /** First instant of the following day, i.e. the exclusive end of {@code date}. */
    public Instant endOfDay(LocalDate date) {
        return date.plusDays(1).atStartOfDay(zone).toInstant();
    }
}
