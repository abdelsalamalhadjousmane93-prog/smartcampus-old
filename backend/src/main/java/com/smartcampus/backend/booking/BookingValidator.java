package com.smartcampus.backend.booking;

/** Applies the business rules of a booking (RG1 to RG5). Overlaps are checked separately by the service. */
public interface BookingValidator {

    /**
     * @throws com.smartcampus.backend.common.exception.BookingRuleException when a rule is violated
     * @throws com.smartcampus.backend.common.exception.AccountDisabledException when the user is deactivated
     */
    void validate(BookingCandidate candidate);
}
