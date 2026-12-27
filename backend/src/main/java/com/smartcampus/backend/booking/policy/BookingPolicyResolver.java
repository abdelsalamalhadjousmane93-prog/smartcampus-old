package com.smartcampus.backend.booking.policy;

import com.smartcampus.backend.user.Role;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Component;

/** Finds the rules of a role among all registered {@link BookingPolicy} implementations. */
@Component
public class BookingPolicyResolver {

    private final Map<Role, BookingPolicy> policies = new EnumMap<>(Role.class);

    public BookingPolicyResolver(List<BookingPolicy> registered) {
        for (BookingPolicy policy : registered) {
            policies.put(policy.role(), policy);
        }
    }

    public BookingRules rulesFor(Role role) {
        BookingPolicy policy = policies.get(role);
        if (policy == null) {
            throw new IllegalStateException("No booking policy registered for role " + role);
        }
        return policy.rules();
    }
}
