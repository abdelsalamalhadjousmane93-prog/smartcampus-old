package com.smartcampus.backend.common.exception;

public class AccountDisabledException extends ApiException {

    public AccountDisabledException() {
        super(ErrorCode.ACCOUNT_DISABLED);
    }
}
