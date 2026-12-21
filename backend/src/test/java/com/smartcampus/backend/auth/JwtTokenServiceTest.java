package com.smartcampus.backend.auth;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.nimbusds.jose.jwk.source.ImmutableSecret;
import com.smartcampus.backend.config.JwtProperties;
import com.smartcampus.backend.user.Role;
import com.smartcampus.backend.user.User;
import java.nio.charset.StandardCharsets;
import java.time.Clock;
import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusJwtEncoder;
import org.springframework.test.util.ReflectionTestUtils;

class JwtTokenServiceTest {

    private JwtTokenService service;
    private JwtDecoder decoder;
    private User admin;

    @BeforeEach
    void setUp() {
        SecretKey key = new SecretKeySpec(
                "0123456789abcdef0123456789abcdef".getBytes(StandardCharsets.UTF_8), "HmacSHA256");
        service = new JwtTokenService(
                new NimbusJwtEncoder(new ImmutableSecret<>(key)),
                new JwtProperties("0123456789abcdef0123456789abcdef", 120, "https://smartcampus.local"),
                Clock.systemUTC());
        decoder = NimbusJwtDecoder.withSecretKey(key).macAlgorithm(MacAlgorithm.HS256).build();

        admin = new User("Admin", "SmartCampus", "admin@usms.ac.ma", "hash", Role.ADMIN);
        ReflectionTestUtils.setField(admin, "id", 7L);
    }

    @Test
    void tokenCarriesSubjectRoleAndUserId() {
        Jwt jwt = decoder.decode(service.generateToken(admin));

        assertEquals("admin@usms.ac.ma", jwt.getSubject());
        assertEquals("ADMIN", jwt.getClaimAsString("role"));
        assertEquals(7L, ((Number) jwt.getClaim("uid")).longValue());
    }

    @Test
    void tokenExpiresAfterTheConfiguredDuration() {
        Jwt jwt = decoder.decode(service.generateToken(admin));

        long seconds = jwt.getExpiresAt().getEpochSecond() - jwt.getIssuedAt().getEpochSecond();
        assertEquals(7200L, seconds);
        assertEquals(7200L, service.expiresInSeconds());
        assertTrue(jwt.getExpiresAt().isAfter(jwt.getIssuedAt()));
    }
}
