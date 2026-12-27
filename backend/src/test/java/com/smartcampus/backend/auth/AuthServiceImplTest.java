package com.smartcampus.backend.auth;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.smartcampus.backend.audit.SecurityEventService;
import com.smartcampus.backend.audit.SecurityEventType;
import com.smartcampus.backend.auth.dto.AuthResponse;
import com.smartcampus.backend.auth.dto.LoginRequest;
import com.smartcampus.backend.auth.dto.RegisterRequest;
import com.smartcampus.backend.auth.dto.UserResponse;
import com.smartcampus.backend.common.exception.AccountDisabledException;
import com.smartcampus.backend.common.exception.AccountLockedException;
import com.smartcampus.backend.common.exception.EmailAlreadyRegisteredException;
import com.smartcampus.backend.common.exception.EmailDomainNotAllowedException;
import com.smartcampus.backend.common.exception.InvalidCredentialsException;
import com.smartcampus.backend.config.AuthProperties;
import com.smartcampus.backend.user.Role;
import com.smartcampus.backend.user.User;
import com.smartcampus.backend.user.UserService;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

@ExtendWith(MockitoExtension.class)
class AuthServiceImplTest {

    private static final Instant NOW = Instant.parse("2026-12-10T10:00:00Z");

    @Mock
    private UserService userService;
    @Mock
    private PasswordEncoder passwordEncoder;
    @Mock
    private EmailDomainPolicy emailDomainPolicy;
    @Mock
    private LoginAttemptService loginAttemptService;
    @Mock
    private SecurityEventService securityEvents;
    @Mock
    private TokenService tokenService;

    private AuthServiceImpl service;
    private User user;

    @BeforeEach
    void setUp() {
        service = new AuthServiceImpl(userService, passwordEncoder, emailDomainPolicy, loginAttemptService,
                securityEvents, tokenService, new AuthProperties("usms.ac.ma", 3, 15),
                Clock.fixed(NOW, ZoneOffset.UTC));
        user = new User("Student", "Demo", "student@usms.ac.ma", "stored-hash", Role.STUDENT);
    }

    // ---- register ---------------------------------------------------------

    @Test
    void registerCreatesAStudentWithNormalizedEmailAndEncodedPassword() {
        when(userService.emailExists("new.student@usms.ac.ma")).thenReturn(false);
        when(passwordEncoder.encode("Passw0rdOK")).thenReturn("encoded");
        when(userService.createStudent("Amina", "Benali", "new.student@usms.ac.ma", "encoded"))
                .thenReturn(new User("Amina", "Benali", "new.student@usms.ac.ma", "encoded", Role.STUDENT));

        UserResponse response = service.register(
                new RegisterRequest(" Amina ", "Benali", "  New.Student@USMS.ac.ma ", "Passw0rdOK"));

        assertEquals("new.student@usms.ac.ma", response.email());
        assertEquals(Role.STUDENT, response.role());
        verify(emailDomainPolicy).assertAllowed("new.student@usms.ac.ma");
    }

    @Test
    void registerRejectsAnEmailAlreadyUsed() {
        when(userService.emailExists("student@usms.ac.ma")).thenReturn(true);

        assertThrows(EmailAlreadyRegisteredException.class, () -> service.register(
                new RegisterRequest("Student", "Demo", "student@usms.ac.ma", "Passw0rdOK")));

        verify(userService, never()).createStudent(anyString(), anyString(), anyString(), anyString());
    }

    @Test
    void registerRejectsADomainOutsideTheInstitution() {
        doThrow(new EmailDomainNotAllowedException("usms.ac.ma")).when(emailDomainPolicy)
                .assertAllowed("someone@gmail.com");

        assertThrows(EmailDomainNotAllowedException.class, () -> service.register(
                new RegisterRequest("Some", "One", "someone@gmail.com", "Passw0rdOK")));

        verify(userService, never()).createStudent(anyString(), anyString(), anyString(), anyString());
    }

    // ---- login ------------------------------------------------------------

    @Test
    void loginReturnsATokenAndResetsFailuresOnSuccess() {
        when(userService.findByEmail("student@usms.ac.ma")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("Passw0rdOK", "stored-hash")).thenReturn(true);
        when(tokenService.generateToken(user)).thenReturn("jwt-token");
        when(tokenService.expiresInSeconds()).thenReturn(7200L);

        AuthResponse response = service.login(new LoginRequest("Student@usms.ac.ma", "Passw0rdOK"));

        assertEquals("jwt-token", response.accessToken());
        assertEquals("Bearer", response.tokenType());
        assertEquals(7200L, response.expiresIn());
        assertEquals("student@usms.ac.ma", response.user().email());
        verify(loginAttemptService).recordSuccess(user);
    }

    @Test
    void loginWithUnknownEmailIsRefusedAndRecorded() {
        when(userService.findByEmail("ghost@usms.ac.ma")).thenReturn(Optional.empty());

        assertThrows(InvalidCredentialsException.class,
                () -> service.login(new LoginRequest("ghost@usms.ac.ma", "whatever1")));

        verify(securityEvents).record(eq(SecurityEventType.LOGIN_FAILED), eq("ghost@usms.ac.ma"), anyString());
        verify(tokenService, never()).generateToken(any());
    }

    @Test
    void loginWithAWrongPasswordIsRefusedAndCounted() {
        when(userService.findByEmail("student@usms.ac.ma")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("wrong-pass1", "stored-hash")).thenReturn(false);
        when(loginAttemptService.recordFailure(user)).thenReturn(false);

        assertThrows(InvalidCredentialsException.class,
                () -> service.login(new LoginRequest("student@usms.ac.ma", "wrong-pass1")));

        verify(loginAttemptService).recordFailure(user);
        verify(tokenService, never()).generateToken(any());
    }

    @Test
    void theFailureThatTriggersTheLockIsReportedAsLocked() {
        when(userService.findByEmail("student@usms.ac.ma")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("wrong-pass1", "stored-hash")).thenReturn(false);
        when(loginAttemptService.recordFailure(user)).thenAnswer(invocation -> {
            user.lockUntil(NOW.plusSeconds(900));
            return true;
        });

        assertThrows(AccountLockedException.class,
                () -> service.login(new LoginRequest("student@usms.ac.ma", "wrong-pass1")));
    }

    @Test
    void loginIsRefusedWhileTheAccountIsLocked() {
        when(userService.findByEmail("student@usms.ac.ma")).thenReturn(Optional.of(user));
        doThrow(new AccountLockedException(NOW.plusSeconds(600), NOW)).when(loginAttemptService).assertNotLocked(user);

        assertThrows(AccountLockedException.class,
                () -> service.login(new LoginRequest("student@usms.ac.ma", "Passw0rdOK")));

        verify(passwordEncoder, never()).matches(anyString(), anyString());
    }

    @Test
    void aDisabledAccountCannotLogInEvenWithTheRightPassword() {
        user.setActive(false);
        when(userService.findByEmail("student@usms.ac.ma")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("Passw0rdOK", "stored-hash")).thenReturn(true);

        assertThrows(AccountDisabledException.class,
                () -> service.login(new LoginRequest("student@usms.ac.ma", "Passw0rdOK")));

        verify(tokenService, never()).generateToken(any());
    }

    // ---- current user -----------------------------------------------------

    @Test
    void currentUserReturnsTheProfile() {
        when(userService.getByEmail("student@usms.ac.ma")).thenReturn(user);

        assertEquals("student@usms.ac.ma", service.currentUser("Student@usms.ac.ma").email());
    }
}
