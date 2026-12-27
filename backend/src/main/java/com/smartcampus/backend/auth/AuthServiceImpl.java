package com.smartcampus.backend.auth;

import com.smartcampus.backend.audit.SecurityEventService;
import com.smartcampus.backend.audit.SecurityEventType;
import com.smartcampus.backend.auth.dto.AuthResponse;
import com.smartcampus.backend.auth.dto.LoginRequest;
import com.smartcampus.backend.auth.dto.RegisterRequest;
import com.smartcampus.backend.auth.dto.UserResponse;
import com.smartcampus.backend.common.exception.AccountDisabledException;
import com.smartcampus.backend.common.exception.AccountLockedException;
import com.smartcampus.backend.common.exception.ApiException;
import com.smartcampus.backend.common.exception.EmailAlreadyRegisteredException;
import com.smartcampus.backend.common.exception.InvalidCredentialsException;
import com.smartcampus.backend.config.AuthProperties;
import com.smartcampus.backend.user.User;
import com.smartcampus.backend.user.UserService;
import java.time.Clock;
import java.util.Locale;
import java.util.Optional;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthServiceImpl implements AuthService {

    private final UserService userService;
    private final PasswordEncoder passwordEncoder;
    private final EmailDomainPolicy emailDomainPolicy;
    private final LoginAttemptService loginAttemptService;
    private final SecurityEventService securityEvents;
    private final TokenService tokenService;
    private final AuthProperties authProperties;
    private final Clock clock;

    public AuthServiceImpl(
            UserService userService,
            PasswordEncoder passwordEncoder,
            EmailDomainPolicy emailDomainPolicy,
            LoginAttemptService loginAttemptService,
            SecurityEventService securityEvents,
            TokenService tokenService,
            AuthProperties authProperties,
            Clock clock) {
        this.userService = userService;
        this.passwordEncoder = passwordEncoder;
        this.emailDomainPolicy = emailDomainPolicy;
        this.loginAttemptService = loginAttemptService;
        this.securityEvents = securityEvents;
        this.tokenService = tokenService;
        this.authProperties = authProperties;
        this.clock = clock;
    }

    @Override
    @Transactional
    public UserResponse register(RegisterRequest request) {
        String email = normalize(request.email());
        emailDomainPolicy.assertAllowed(email);
        if (userService.emailExists(email)) {
            throw new EmailAlreadyRegisteredException();
        }
        User user = userService.createStudent(
                request.firstName().trim(),
                request.lastName().trim(),
                email,
                passwordEncoder.encode(request.password()));
        return UserResponse.from(user);
    }

    /**
     * {@code noRollbackFor}: failed attempts and security events must be persisted
     * even though the method ends with an exception.
     */
    @Override
    @Transactional(noRollbackFor = ApiException.class)
    public AuthResponse login(LoginRequest request) {
        String email = normalize(request.email());

        Optional<User> found = userService.findByEmail(email);
        if (found.isEmpty()) {
            securityEvents.record(SecurityEventType.LOGIN_FAILED, email, "Login attempt for an unknown account");
            throw new InvalidCredentialsException();
        }
        User user = found.get();

        loginAttemptService.assertNotLocked(user);

        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            boolean lockedNow = loginAttemptService.recordFailure(user);
            if (lockedNow) {
                throw new AccountLockedException(user.getLockedUntil(), clock.instant());
            }
            throw new InvalidCredentialsException();
        }
        if (!user.isActive()) {
            throw new AccountDisabledException();
        }

        loginAttemptService.recordSuccess(user);
        return new AuthResponse(
                tokenService.generateToken(user),
                "Bearer",
                tokenService.expiresInSeconds(),
                UserResponse.from(user));
    }

    @Override
    @Transactional(readOnly = true)
    public UserResponse currentUser(String email) {
        return UserResponse.from(userService.getByEmail(normalize(email)));
    }

    private static String normalize(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }
}
