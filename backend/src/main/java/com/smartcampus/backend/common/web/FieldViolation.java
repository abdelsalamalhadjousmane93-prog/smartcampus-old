package com.smartcampus.backend.common.web;

/** A single invalid field of a request body. */
public record FieldViolation(String field, String message) {
}
