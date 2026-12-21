package com.smartcampus.backend.auth;

/** Rule deciding which email addresses may register (RG9). */
public interface EmailDomainPolicy {

    /** @throws com.smartcampus.backend.common.exception.EmailDomainNotAllowedException when refused */
    void assertAllowed(String normalizedEmail);
}
