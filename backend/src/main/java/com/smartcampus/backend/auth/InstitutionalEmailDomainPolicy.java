package com.smartcampus.backend.auth;

import com.smartcampus.backend.common.exception.EmailDomainNotAllowedException;
import com.smartcampus.backend.config.AuthProperties;
import java.util.Locale;
import org.springframework.stereotype.Component;

/** Accepts the configured institutional domain and its sub-domains. */
@Component
public class InstitutionalEmailDomainPolicy implements EmailDomainPolicy {

    private final String allowedDomain;

    public InstitutionalEmailDomainPolicy(AuthProperties properties) {
        this.allowedDomain = properties.allowedEmailDomain().toLowerCase(Locale.ROOT);
    }

    @Override
    public void assertAllowed(String normalizedEmail) {
        int at = normalizedEmail.lastIndexOf('@');
        String domain = at >= 0 ? normalizedEmail.substring(at + 1) : "";
        boolean allowed = domain.equals(allowedDomain) || domain.endsWith("." + allowedDomain);
        if (!allowed) {
            throw new EmailDomainNotAllowedException(allowedDomain);
        }
    }
}
