package com.smartcampus.backend.common.exception;

/** A booking request that violates a business rule (duration, opening hours, room type, limits...). */
public class BookingRuleException extends ApiException {

    public BookingRuleException(ErrorCode code, String message) {
        super(code, message);
    }
}
