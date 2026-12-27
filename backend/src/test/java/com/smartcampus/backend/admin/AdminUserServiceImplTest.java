package com.smartcampus.backend.admin;

import static com.smartcampus.backend.admin.AdminTestData.ADMIN_EMAIL;
import static com.smartcampus.backend.admin.AdminTestData.campusTime;
import static com.smartcampus.backend.admin.AdminTestData.user;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.smartcampus.backend.admin.dto.AdminUserResponse;
import com.smartcampus.backend.common.exception.ApiException;
import com.smartcampus.backend.common.exception.ErrorCode;
import com.smartcampus.backend.user.Role;
import com.smartcampus.backend.user.User;
import com.smartcampus.backend.user.UserRepository;
import java.time.Instant;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

@ExtendWith(MockitoExtension.class)
class AdminUserServiceImplTest {

    @Mock
    private UserRepository userRepository;
    @Mock
    private AdminAuditService auditService;

    private AdminUserServiceImpl service;

    @BeforeEach
    void setUp() {
        service = new AdminUserServiceImpl(userRepository, auditService, campusTime());
    }

    private User admin() {
        User admin = user(1L, Role.ADMIN);
        ReflectionTestUtils.setField(admin, "email", ADMIN_EMAIL);
        return admin;
    }

    @Test
    void changeRoleUpdatesUserAndAudits() {
        User student = user(2L, Role.STUDENT);
        when(userRepository.findById(2L)).thenReturn(Optional.of(student));

        AdminUserResponse response = service.changeRole(ADMIN_EMAIL, 2L, Role.STAFF);

        assertEquals(Role.STAFF, response.role());
        verify(auditService).record(ADMIN_EMAIL, AdminAction.USER_ROLE_CHANGED, "USER", 2L,
                "user2@usms.ac.ma: STUDENT -> STAFF");
    }

    @Test
    void administratorCannotChangeOwnRole() {
        when(userRepository.findById(1L)).thenReturn(Optional.of(admin()));

        ApiException ex = assertThrows(ApiException.class, () -> service.changeRole(ADMIN_EMAIL, 1L, Role.STAFF));

        assertEquals(ErrorCode.CANNOT_MODIFY_SELF, ex.code());
    }

    @Test
    void administratorCannotDeactivateSelf() {
        when(userRepository.findById(1L)).thenReturn(Optional.of(admin()));

        ApiException ex = assertThrows(ApiException.class, () -> service.setActive(ADMIN_EMAIL, 1L, false));

        assertEquals(ErrorCode.CANNOT_MODIFY_SELF, ex.code());
    }

    @Test
    void lastActiveAdministratorCannotBeDemoted() {
        User otherAdmin = user(3L, Role.ADMIN);
        when(userRepository.findById(3L)).thenReturn(Optional.of(otherAdmin));
        when(userRepository.countByRoleAndActiveTrue(Role.ADMIN)).thenReturn(1L);

        ApiException ex = assertThrows(ApiException.class, () -> service.changeRole(ADMIN_EMAIL, 3L, Role.STAFF));

        assertEquals(ErrorCode.LAST_ADMIN_PROTECTED, ex.code());
    }

    @Test
    void anAdministratorCanBeDemotedWhenAnotherOneRemains() {
        User otherAdmin = user(3L, Role.ADMIN);
        when(userRepository.findById(3L)).thenReturn(Optional.of(otherAdmin));
        when(userRepository.countByRoleAndActiveTrue(Role.ADMIN)).thenReturn(2L);

        assertEquals(Role.STAFF, service.changeRole(ADMIN_EMAIL, 3L, Role.STAFF).role());
    }

    @Test
    void deactivateAndReactivateAreAudited() {
        User student = user(2L, Role.STUDENT);
        when(userRepository.findById(2L)).thenReturn(Optional.of(student));

        assertFalse(service.setActive(ADMIN_EMAIL, 2L, false).active());
        verify(auditService).record(ADMIN_EMAIL, AdminAction.USER_DEACTIVATED, "USER", 2L, "user2@usms.ac.ma");

        assertTrue(service.setActive(ADMIN_EMAIL, 2L, true).active());
        verify(auditService).record(ADMIN_EMAIL, AdminAction.USER_ACTIVATED, "USER", 2L, "user2@usms.ac.ma");
    }

    @Test
    void unlockClearsFailuresAndLock() {
        User locked = user(2L, Role.STUDENT);
        locked.incrementFailedAttempts();
        locked.lockUntil(Instant.parse("2026-12-21T09:00:00Z"));
        when(userRepository.findById(2L)).thenReturn(Optional.of(locked));

        AdminUserResponse response = service.unlock(ADMIN_EMAIL, 2L);

        assertFalse(response.locked());
        assertEquals(0, response.failedAttempts());
        verify(auditService).record(ADMIN_EMAIL, AdminAction.USER_UNLOCKED, "USER", 2L, "user2@usms.ac.ma");
    }
}
