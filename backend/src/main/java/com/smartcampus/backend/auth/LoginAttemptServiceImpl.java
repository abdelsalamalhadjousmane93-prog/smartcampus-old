package com.smartcampus.backend.auth;

import com.smartcampus.backend.audit.SecurityEventService;
import com.smartcampus.backend.audit.SecurityEventType;
import com.smartcampus.backend.common.exception.AccountLockedException;
import com.smartcampus.backend.config.AuthProperties;
import com.smartcampus.backend.user.User;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import org.springframework.stereotype.Service;

@Service
public class LoginAttemptServiceImpl implements LoginAttemptService {

    private final AuthProperties properties;
    private final SecurityEventService securityEvents;
    private final Clock clock;

    public LoginAttemptServiceImpl(AuthProperties properties, SecurityEventService securityEvents, Clock clock) {
        this.properties = properties;
        this.securityEvents = securityEvents;
        this.clock = clock;
    }

    @Override
    public void assertNotLocked(User user) {
        Instant now = clock.instant();
        if (user.isLockedAt(now)) {
            throw new AccountLockedException(user.getLockedUntil(), now);
        }
        if (user.getLockedUntil() != null) {
            user.clearLoginFailures();
        }
    }

    @Override
    public boolean recordFailure(User user) {
        Instant now = clock.instant();
        user.incrementFailedAttempts();
        securityEvents.record(SecurityEventType.LOGIN_FAILED, user.getEmail(),
                "Failed login attempt #" + user.getFailedAttempts());

        if (user.getFailedAttempts() < properties.maxFailedAttempts()) {
            return false;
        }
        Instant until = now.plus(Duration.ofMinutes(properties.lockMinutes()));
        user.lockUntil(until);
        securityEvents.record(SecurityEventType.ACCOUNT_LOCKED, user.getEmail(),
                "Account locked after " + user.getFailedAttempts() + " consecutive failed attempts until " + until);
        return true;
    }

    @Override
    public void recordSuccess(User user) {
        if (user.getFailedAttempts() > 0 || user.getLockedUntil() != null) {
            user.clearLoginFailures();
        }
    }
}
