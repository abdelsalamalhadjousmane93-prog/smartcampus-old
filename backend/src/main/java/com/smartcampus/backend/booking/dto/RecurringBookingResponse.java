package com.smartcampus.backend.booking.dto;

import java.util.List;
import java.util.UUID;

public record RecurringBookingResponse(UUID seriesId, List<BookingResponse> created, List<SkippedOccurrence> skipped) {
}
