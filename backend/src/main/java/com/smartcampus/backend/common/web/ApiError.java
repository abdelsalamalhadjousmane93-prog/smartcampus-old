package com.smartcampus.backend.common.web;

import java.time.Instant;
import java.util.List;

/** Unique error format of the API. */
public record ApiError(
        Instant timestamp,
        int status,
        String code,
        String message,
        String path,
        List<FieldViolation> fieldErrors) {
}
