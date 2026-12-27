package com.smartcampus.backend.booking.dto;

import java.time.LocalDate;
import java.util.List;

/** Occupied slots of a room for one campus-local day, with the opening hours to display. */
public record AvailabilityResponse(
        Long roomId,
        LocalDate date,
        String opensAt,
        String closesAt,
        String timeZone,
        List<BusySlot> busy) {
}
