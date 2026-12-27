package com.smartcampus.backend.admin;

import com.smartcampus.backend.admin.dto.AuditLogResponse;
import com.smartcampus.backend.admin.dto.SecurityEventResponse;
import com.smartcampus.backend.audit.SecurityEventType;
import com.smartcampus.backend.common.web.PageResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/admin")
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "Admin - Monitoring")
public class AdminMonitoringController {

    private final AdminMonitoringService service;

    public AdminMonitoringController(AdminMonitoringService service) {
        this.service = service;
    }

    @GetMapping("/security-events")
    public PageResponse<SecurityEventResponse> securityEvents(
            @RequestParam(name = "type", required = false) SecurityEventType type,
            @RequestParam(name = "q", required = false) String q,
            @RequestParam(name = "page", defaultValue = "0") int page,
            @RequestParam(name = "size", defaultValue = "20") int size) {
        return service.securityEvents(type, q, page, size);
    }

    @GetMapping("/audit-log")
    public PageResponse<AuditLogResponse> auditLog(
            @RequestParam(name = "page", defaultValue = "0") int page,
            @RequestParam(name = "size", defaultValue = "20") int size) {
        return service.auditLog(page, size);
    }
}
