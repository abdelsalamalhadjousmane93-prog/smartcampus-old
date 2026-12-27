package com.smartcampus.backend.admin;

import com.smartcampus.backend.admin.dto.AdminUserResponse;
import com.smartcampus.backend.common.web.PageResponse;
import com.smartcampus.backend.user.Role;

/** ADM-02: user management. */
public interface AdminUserService {

    PageResponse<AdminUserResponse> search(AdminUserFilter filter, int page, int size);

    AdminUserResponse changeRole(String adminEmail, Long userId, Role role);

    AdminUserResponse setActive(String adminEmail, Long userId, boolean active);

    /** Removes a temporary lockout caused by repeated failed logins. */
    AdminUserResponse unlock(String adminEmail, Long userId);
}
