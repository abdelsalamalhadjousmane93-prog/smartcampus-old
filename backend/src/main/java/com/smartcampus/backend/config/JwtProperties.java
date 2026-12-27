package com.smartcampus.backend.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;

/** JWT settings ({@code app.jwt.*}). The secret must contain at least 32 characters (HS256). */
@ConfigurationProperties(prefix = "app.jwt")
public record JwtProperties(
        String secret,
        @DefaultValue("120") long expirationMinutes,
        @DefaultValue("https://smartcampus.local") String issuer) {
}
