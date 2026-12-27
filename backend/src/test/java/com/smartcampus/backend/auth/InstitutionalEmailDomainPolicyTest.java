package com.smartcampus.backend.auth;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertThrows;

import com.smartcampus.backend.common.exception.EmailDomainNotAllowedException;
import com.smartcampus.backend.config.AuthProperties;
import org.junit.jupiter.api.Test;

class InstitutionalEmailDomainPolicyTest {

    private final InstitutionalEmailDomainPolicy policy =
            new InstitutionalEmailDomainPolicy(new AuthProperties("usms.ac.ma", 3, 15));

    @Test
    void acceptsTheInstitutionalDomain() {
        assertDoesNotThrow(() -> policy.assertAllowed("student@usms.ac.ma"));
    }

    @Test
    void acceptsSubDomains() {
        assertDoesNotThrow(() -> policy.assertAllowed("student@etu.usms.ac.ma"));
    }

    @Test
    void refusesOtherDomains() {
        assertThrows(EmailDomainNotAllowedException.class, () -> policy.assertAllowed("someone@gmail.com"));
    }

    @Test
    void refusesLookAlikeDomains() {
        assertThrows(EmailDomainNotAllowedException.class, () -> policy.assertAllowed("someone@fakeusms.ac.ma"));
    }
}
