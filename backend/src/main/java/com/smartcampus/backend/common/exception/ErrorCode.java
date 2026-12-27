package com.smartcampus.backend.common.exception;

import org.springframework.http.HttpStatus;

/**
 * Stable, machine-readable error codes returned by the API.
 * The frontend maps each code to a localized message.
 */
public enum ErrorCode {

    VALIDATION_ERROR(HttpStatus.BAD_REQUEST, "Request validation failed"),
    EMAIL_DOMAIN_NOT_ALLOWED(HttpStatus.BAD_REQUEST, "This email domain is not allowed"),
    INVALID_CREDENTIALS(HttpStatus.UNAUTHORIZED, "Invalid email or password"),
    UNAUTHORIZED(HttpStatus.UNAUTHORIZED, "Authentication is required"),
    ACCOUNT_DISABLED(HttpStatus.FORBIDDEN, "This account is disabled"),
    ACCESS_DENIED(HttpStatus.FORBIDDEN, "Access denied"),
    RESOURCE_NOT_FOUND(HttpStatus.NOT_FOUND, "Resource not found"),
    EMAIL_ALREADY_REGISTERED(HttpStatus.CONFLICT, "Email already registered"),
    BOOKING_CONFLICT(HttpStatus.CONFLICT, "Room already booked for this slot"),
    BOOKING_ALREADY_CANCELLED(HttpStatus.CONFLICT, "This booking is already cancelled"),
    BOOKING_INVALID_DURATION(HttpStatus.UNPROCESSABLE_ENTITY, "Invalid booking duration"),
    BOOKING_IN_PAST(HttpStatus.UNPROCESSABLE_ENTITY, "A booking must start in the future"),
    BOOKING_OUTSIDE_HOURS(HttpStatus.UNPROCESSABLE_ENTITY, "A booking must be within the opening hours"),
    BOOKING_TOO_FAR(HttpStatus.UNPROCESSABLE_ENTITY, "This date is too far in the future"),
    BOOKING_LIMIT_REACHED(HttpStatus.UNPROCESSABLE_ENTITY, "Maximum number of upcoming bookings reached"),
    BOOKING_CANCEL_TOO_LATE(HttpStatus.UNPROCESSABLE_ENTITY, "It is too late to cancel this booking"),
    ROOM_TYPE_NOT_ALLOWED(HttpStatus.UNPROCESSABLE_ENTITY, "Your role cannot book this type of room"),
    ROOM_INACTIVE(HttpStatus.UNPROCESSABLE_ENTITY, "This room is not available for booking"),
    PURPOSE_REQUIRED(HttpStatus.UNPROCESSABLE_ENTITY, "A purpose or course name is required"),
    ROOM_ALREADY_EXISTS(HttpStatus.CONFLICT, "A room with this name already exists in this building"),
    ROOM_HAS_FUTURE_BOOKINGS(HttpStatus.CONFLICT, "This room still has upcoming bookings"),
    EQUIPMENT_ALREADY_EXISTS(HttpStatus.CONFLICT, "This equipment already exists"),
    EQUIPMENT_IN_USE(HttpStatus.CONFLICT, "This equipment is still assigned to rooms"),
    CANNOT_MODIFY_SELF(HttpStatus.CONFLICT, "You cannot change your own role or status"),
    LAST_ADMIN_PROTECTED(HttpStatus.CONFLICT, "The last active administrator cannot be removed"),
    BOOKING_ALREADY_ENDED(HttpStatus.CONFLICT, "This booking has already ended"),
    INVALID_PERIOD(HttpStatus.BAD_REQUEST, "The requested period is invalid"),
    DATA_CONFLICT(HttpStatus.CONFLICT, "The operation conflicts with existing data"),
    ACCOUNT_LOCKED(HttpStatus.LOCKED, "Account temporarily locked"),
    INTERNAL_ERROR(HttpStatus.INTERNAL_SERVER_ERROR, "Unexpected server error");

    private final HttpStatus status;
    private final String defaultMessage;

    ErrorCode(HttpStatus status, String defaultMessage) {
        this.status = status;
        this.defaultMessage = defaultMessage;
    }

    public HttpStatus status() {
        return status;
    }

    public String defaultMessage() {
        return defaultMessage;
    }
}
