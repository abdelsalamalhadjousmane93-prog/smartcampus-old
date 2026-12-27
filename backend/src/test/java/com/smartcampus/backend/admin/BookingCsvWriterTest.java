package com.smartcampus.backend.admin;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.Test;

class BookingCsvWriterTest {

    @Test
    void nullBecomesEmpty() {
        assertEquals("", BookingCsvWriter.cell(null));
    }

    @Test
    void quotesAndEscapesDoubleQuotes() {
        assertEquals("\"say \"\"hi\"\"\"", BookingCsvWriter.cell("say \"hi\""));
    }

    @Test
    void neutralisesFormulaInjection() {
        assertEquals("\"'=HYPERLINK(\"\"x\"\")\"", BookingCsvWriter.cell("=HYPERLINK(\"x\")"));
        assertEquals("\"'+1\"", BookingCsvWriter.cell("+1"));
        assertEquals("\"'@cmd\"", BookingCsvWriter.cell("@cmd"));
    }

    @Test
    void removesLineBreaks() {
        assertEquals("\"a b\"", BookingCsvWriter.cell("a\nb"));
    }
}
