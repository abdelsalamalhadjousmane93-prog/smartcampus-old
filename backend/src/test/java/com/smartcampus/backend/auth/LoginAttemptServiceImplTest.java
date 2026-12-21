package com.smartcampus.backend.auth;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;

import com.smartcampus.backend.audit.SecurityEventService;
import com.smartcampus.backend.audit.SecurityEventType;
import com.smartcampus.backend.common.exception.AccountLockedException;
import com.smartcampus.backend.config.AuthProperties;
import com.smartcampus.backend.user.Role;
import com.smartcampus.backend.user.User;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneOffset;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class LoginAttemptServiceImplTest {

    private static final Instant NOW = Instant.parse("2026-12-10T10:00:00Z");

    @Mock
    private SecurityEventService securityEvents;

    private LoginAttemptServiceImpl service;
    private User user;

    @BeforeEach
    void setUp() {
        Clock clock = Clock.fixed(NOW, ZoneOffset.UTC);
        service = new LoginAttemptServiceImpl(new AuthProperties("usms.ac.ma", 3, 15), securityEvents, clock);
        user = new User("Student", "Demo", "student@usms.ac.ma", "hash", Role.STUDENT);
    }

    @Test
    void firstFailuresDoNotLockTheAccount() {
        assertFalse(service.recordFailure(user));
        assertFalse(service.recordFailure(user));

        assertEquals(2, user.getFailedAttempts());
        assertNull(user.getLockedUntil());
        verify(securityEvents, times(2)).record(eq(SecurityEventType.LOGIN_FAILED), eq("student@usms.ac.ma"), anyString());
    }

    @Test
    void thirdConsecutiveFailureLocksTheAccountForFifteenMinutes() {
        service.recordFailure(user);
        service.recordFailure(user);
        boolean lockedNow = service.recordFailure(user);

        assertTrue(lockedNow);
        assertEquals(NOW.plus(Duration.ofMinutes(15)), user.getLockedUntil());
        verify(securityEvents).record(eq(SecurityEventType.ACCOUNT_LOCKED), eq("student@usms.ac.ma"), anyString());
    }

    @Test
    void lockedAccountIsRejected() {
        user.lockUntil(NOW.plusSeconds(300));

        assertThrows(AccountLockedException.class, () -> service.assertNotLocked(user));
    }

    @Test
    void expiredLockIsClearedAndAttemptsAreReset() {
        user.incrementFailedAttempts();
        user.incrementFailedAttempts();
        user.incrementFailedAttempts();
        user.lockUntil(NOW.minusSeconds(1));

        service.assertNotLocked(user);

        assertEquals(0, user.getFailedAttempts());
        assertNull(user.getLockedUntil());
    }

    @Test
    void successfulLoginResetsTheCounter() {
        user.incrementFailedAttempts();
        user.incrementFailedAttempts();

        service.recordSuccess(user);

        assertEquals(0, user.getFailedAttempts());
    }
}
