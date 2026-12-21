package com.smartcampus.backend.auth;

import com.smartcampus.backend.user.User;

/** Brute-force protection: temporary lock after consecutive failed logins (RG8). */
public interface LoginAttemptService {

    /**
     * @throws com.smartcampus.backend.common.exception.AccountLockedException while the lock is active.
     *     An expired lock is cleared so the user gets a fresh set of attempts.
     */
    void assertNotLocked(User user);

    /** @return {@code true} when this failure triggered the lock */
    boolean recordFailure(User user);

    void recordSuccess(User user);
}
