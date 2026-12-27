package com.smartcampus.backend.admin;

import com.smartcampus.backend.admin.dto.AdminUserResponse;
import com.smartcampus.backend.admin.dto.RoleChangeRequest;
import com.smartcampus.backend.admin.dto.UserStatusRequest;
import com.smartcampus.backend.common.web.PageResponse;
import com.smartcampus.backend.user.Role;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/admin/users")
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "Admin - Users")
public class AdminUserController {

    private final AdminUserService service;

    public AdminUserController(AdminUserService service) {
        this.service = service;
    }

    @GetMapping
    public PageResponse<AdminUserResponse> search(
            @RequestParam(name = "q", required = false) String q,
            @RequestParam(name = "role", required = false) Role role,
            @RequestParam(name = "active", required = false) Boolean active,
            @RequestParam(name = "page", defaultValue = "0") int page,
            @RequestParam(name = "size", defaultValue = "10") int size) {
        return service.search(new AdminUserFilter(q, role, active), page, size);
    }

    @PatchMapping("/{id}/role")
    public AdminUserResponse changeRole(@PathVariable("id") Long id, @Valid @RequestBody RoleChangeRequest request,
                                        @AuthenticationPrincipal Jwt jwt) {
        return service.changeRole(jwt.getSubject(), id, request.role());
    }

    @PatchMapping("/{id}/status")
    public AdminUserResponse setStatus(@PathVariable("id") Long id, @RequestBody UserStatusRequest request,
                                       @AuthenticationPrincipal Jwt jwt) {
        return service.setActive(jwt.getSubject(), id, request.active());
    }

    @PostMapping("/{id}/unlock")
    public AdminUserResponse unlock(@PathVariable("id") Long id, @AuthenticationPrincipal Jwt jwt) {
        return service.unlock(jwt.getSubject(), id);
    }
}
