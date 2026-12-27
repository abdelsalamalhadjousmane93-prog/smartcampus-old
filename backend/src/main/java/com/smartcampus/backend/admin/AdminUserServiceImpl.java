package com.smartcampus.backend.admin;

import com.smartcampus.backend.admin.dto.AdminUserResponse;
import com.smartcampus.backend.common.exception.ApiException;
import com.smartcampus.backend.common.exception.ErrorCode;
import com.smartcampus.backend.common.exception.ResourceNotFoundException;
import com.smartcampus.backend.common.web.PageResponse;
import com.smartcampus.backend.config.CampusTime;
import com.smartcampus.backend.user.Role;
import com.smartcampus.backend.user.User;
import com.smartcampus.backend.user.UserRepository;
import jakarta.persistence.criteria.Predicate;
import java.util.ArrayList;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class AdminUserServiceImpl implements AdminUserService {

    private final UserRepository userRepository;
    private final AdminAuditService auditService;
    private final CampusTime campusTime;

    public AdminUserServiceImpl(UserRepository userRepository, AdminAuditService auditService, CampusTime campusTime) {
        this.userRepository = userRepository;
        this.auditService = auditService;
        this.campusTime = campusTime;
    }

    @Override
    public PageResponse<AdminUserResponse> search(AdminUserFilter filter, int page, int size) {
        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), 100);
        Page<User> result = userRepository.findAll(specification(filter),
                PageRequest.of(safePage, safeSize, Sort.by("lastName", "firstName", "id")));
        List<AdminUserResponse> content = result.getContent().stream()
                .map(user -> AdminUserResponse.from(user, campusTime.now()))
                .toList();
        return PageResponse.of(content, safePage, safeSize, result.getTotalElements());
    }

    @Override
    @Transactional
    public AdminUserResponse changeRole(String adminEmail, Long userId, Role role) {
        User user = find(userId);
        ensureNotSelf(adminEmail, user);
        if (user.getRole() == role) {
            return AdminUserResponse.from(user, campusTime.now());
        }
        if (user.getRole() == Role.ADMIN && user.isActive()) {
            ensureAnotherActiveAdmin();
        }
        Role previous = user.getRole();
        user.setRole(role);
        auditService.record(adminEmail, AdminAction.USER_ROLE_CHANGED, "USER", userId,
                user.getEmail() + ": " + previous + " -> " + role);
        return AdminUserResponse.from(user, campusTime.now());
    }

    @Override
    @Transactional
    public AdminUserResponse setActive(String adminEmail, Long userId, boolean active) {
        User user = find(userId);
        ensureNotSelf(adminEmail, user);
        if (user.isActive() == active) {
            return AdminUserResponse.from(user, campusTime.now());
        }
        if (!active && user.getRole() == Role.ADMIN) {
            ensureAnotherActiveAdmin();
        }
        user.setActive(active);
        auditService.record(adminEmail, active ? AdminAction.USER_ACTIVATED : AdminAction.USER_DEACTIVATED,
                "USER", userId, user.getEmail());
        return AdminUserResponse.from(user, campusTime.now());
    }

    @Override
    @Transactional
    public AdminUserResponse unlock(String adminEmail, Long userId) {
        User user = find(userId);
        user.clearLoginFailures();
        auditService.record(adminEmail, AdminAction.USER_UNLOCKED, "USER", userId, user.getEmail());
        return AdminUserResponse.from(user, campusTime.now());
    }

    private User find(Long id) {
        return userRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("User", id));
    }

    private static void ensureNotSelf(String adminEmail, User target) {
        if (target.getEmail().equalsIgnoreCase(adminEmail)) {
            throw new ApiException(ErrorCode.CANNOT_MODIFY_SELF);
        }
    }

    /** The target is itself an active admin, so at least two must exist for one to be removed. */
    private void ensureAnotherActiveAdmin() {
        if (userRepository.countByRoleAndActiveTrue(Role.ADMIN) <= 1) {
            throw new ApiException(ErrorCode.LAST_ADMIN_PROTECTED);
        }
    }

    static Specification<User> specification(AdminUserFilter filter) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (filter.q() != null && !filter.q().isBlank()) {
                String pattern = "%" + AdminRoomSearchDao.escapeLike(filter.q().trim().toLowerCase()) + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.<String>get("firstName")), pattern, '\\'),
                        cb.like(cb.lower(root.<String>get("lastName")), pattern, '\\'),
                        cb.like(cb.lower(root.<String>get("email")), pattern, '\\')));
            }
            if (filter.role() != null) {
                predicates.add(cb.equal(root.get("role"), filter.role()));
            }
            if (filter.active() != null) {
                predicates.add(cb.equal(root.<Boolean>get("active"), filter.active()));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }
}
