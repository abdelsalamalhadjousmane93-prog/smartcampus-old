package com.smartcampus.backend.common.exception;

public class EmailDomainNotAllowedException extends ApiException {

    public EmailDomainNotAllowedException(String allowedDomain) {
        super(ErrorCode.EMAIL_DOMAIN_NOT_ALLOWED, "Only @" + allowedDomain + " email addresses can register");
    }
}
