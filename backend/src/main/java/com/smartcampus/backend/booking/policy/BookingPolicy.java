package com.smartcampus.backend.booking.policy;

import com.smartcampus.backend.user.Role;

/**
 * Strategy giving the booking rules of one role. Supporting a new role only requires a new implementation
 * (open/closed principle): the validator never inspects roles itself.
 */
public interface BookingPolicy {

    Role role();

    BookingRules rules();
}
