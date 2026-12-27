package com.smartcampus.backend.common.exception;

public class BookingConflictException extends ApiException {

    public BookingConflictException() {
        super(ErrorCode.BOOKING_CONFLICT);
    }
}
