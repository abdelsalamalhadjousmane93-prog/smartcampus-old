package com.smartcampus.backend.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;

/** Authentication rules ({@code app.auth.*}). */
@ConfigurationProperties(prefix = "app.auth")
public record AuthProperties(
        @DefaultValue("usms.ac.ma") String allowedEmailDomain,
        @DefaultValue("3") int maxFailedAttempts,
        @DefaultValue("15") int lockMinutes) {
}
