package com.smartcampus.backend.admin;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AdminAuditServiceImpl implements AdminAuditService {

    private final AdminAuditLogRepository repository;

    public AdminAuditServiceImpl(AdminAuditLogRepository repository) {
        this.repository = repository;
    }

    @Override
    @Transactional
    public void record(String adminEmail, AdminAction action, String targetType, Object targetId, String details) {
        repository.save(new AdminAuditLog(adminEmail, action, targetType,
                targetId == null ? null : String.valueOf(targetId), details));
    }
}
