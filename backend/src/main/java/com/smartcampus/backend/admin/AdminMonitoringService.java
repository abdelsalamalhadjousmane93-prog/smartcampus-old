package com.smartcampus.backend.admin;

import com.smartcampus.backend.admin.dto.AuditLogResponse;
import com.smartcampus.backend.admin.dto.SecurityEventResponse;
import com.smartcampus.backend.audit.SecurityEventType;
import com.smartcampus.backend.common.web.PageResponse;

/** Read access to the security journal and the administrative audit log. */
public interface AdminMonitoringService {

    PageResponse<SecurityEventResponse> securityEvents(SecurityEventType type, String q, int page, int size);

    PageResponse<AuditLogResponse> auditLog(int page, int size);
}
