package com.smartcampus.backend.common.exception;

import java.time.Duration;
import java.time.Instant;

public class AccountLockedException extends ApiException {

    public AccountLockedException(Instant lockedUntil, Instant now) {
        super(ErrorCode.ACCOUNT_LOCKED, buildMessage(lockedUntil, now));
    }

    private static String buildMessage(Instant lockedUntil, Instant now) {
        long minutes = Math.max(1, Duration.between(now, lockedUntil).toMinutes() + 1);
        return "Account temporarily locked. Try again in " + minutes + " minute(s).";
    }
}
