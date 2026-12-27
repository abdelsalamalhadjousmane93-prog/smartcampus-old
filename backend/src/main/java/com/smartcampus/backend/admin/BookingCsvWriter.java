package com.smartcampus.backend.admin;

import com.smartcampus.backend.booking.Booking;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

/** Builds the CSV export of bookings, neutralising spreadsheet formula injection. */
final class BookingCsvWriter {

    private static final DateTimeFormatter FORMAT = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");
    private static final String HEADER = "id;room;building;booker;email;role;start;end;status;purpose;cancel_reason";

    private BookingCsvWriter() {
    }

    static String write(List<Booking> bookings, ZoneId zone) {
        StringBuilder csv = new StringBuilder(HEADER).append("\r\n");
        for (Booking b : bookings) {
            csv.append(String.join(";",
                            String.valueOf(b.getId()),
                            cell(b.getRoom().getName()),
                            cell(b.getRoom().getBuilding()),
                            cell(b.getUser().getFirstName() + " " + b.getUser().getLastName()),
                            cell(b.getUser().getEmail()),
                            b.getUser().getRole().name(),
                            ZonedDateTime.ofInstant(b.getStartTime(), zone).format(FORMAT),
                            ZonedDateTime.ofInstant(b.getEndTime(), zone).format(FORMAT),
                            b.getStatus().name(),
                            cell(b.getPurpose()),
                            cell(b.getCancelReason())))
                    .append("\r\n");
        }
        return csv.toString();
    }

    /** Quotes the value and prefixes dangerous leading characters so that Excel never evaluates it as a formula. */
    static String cell(String value) {
        if (value == null) {
            return "";
        }
        String safe = value.replace("\r", " ").replace("\n", " ");
        if (!safe.isEmpty() && "=+-@\t".indexOf(safe.charAt(0)) >= 0) {
            safe = "'" + safe;
        }
        return "\"" + safe.replace("\"", "\"\"") + "\"";
    }
}
