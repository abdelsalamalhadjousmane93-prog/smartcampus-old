package com.smartcampus.backend.admin;

import com.smartcampus.backend.user.Role;

/** Optional filters of the user list; {@code q} matches first name, last name or e-mail. */
public record AdminUserFilter(String q, Role role, Boolean active) {
}
