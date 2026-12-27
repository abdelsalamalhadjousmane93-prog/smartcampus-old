package com.smartcampus.backend.admin;

import com.smartcampus.backend.admin.dto.AuditLogResponse;
import com.smartcampus.backend.admin.dto.SecurityEventResponse;
import com.smartcampus.backend.audit.SecurityEvent;
import com.smartcampus.backend.audit.SecurityEventRepository;
import com.smartcampus.backend.audit.SecurityEventType;
import com.smartcampus.backend.common.web.PageResponse;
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
public class AdminMonitoringServiceImpl implements AdminMonitoringService {

    private final SecurityEventRepository securityEventRepository;
    private final AdminAuditLogRepository auditLogRepository;

    public AdminMonitoringServiceImpl(SecurityEventRepository securityEventRepository,
                                      AdminAuditLogRepository auditLogRepository) {
        this.securityEventRepository = securityEventRepository;
        this.auditLogRepository = auditLogRepository;
    }

    @Override
    public PageResponse<SecurityEventResponse> securityEvents(SecurityEventType type, String q, int page, int size) {
        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), 100);
        Specification<SecurityEvent> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (type != null) {
                predicates.add(cb.equal(root.get("type"), type));
            }
            if (q != null && !q.isBlank()) {
                String pattern = "%" + AdminRoomSearchDao.escapeLike(q.trim().toLowerCase()) + "%";
                predicates.add(cb.like(cb.lower(root.<String>get("userEmail")), pattern, '\\'));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };
        Page<SecurityEvent> result = securityEventRepository.findAll(spec,
                PageRequest.of(safePage, safeSize, Sort.by(Sort.Direction.DESC, "createdAt", "id")));
        return PageResponse.of(result.getContent().stream().map(SecurityEventResponse::from).toList(),
                safePage, safeSize, result.getTotalElements());
    }

    @Override
    public PageResponse<AuditLogResponse> auditLog(int page, int size) {
        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), 100);
        Page<AdminAuditLog> result = auditLogRepository.findAllByOrderByCreatedAtDesc(PageRequest.of(safePage, safeSize));
        return PageResponse.of(result.getContent().stream().map(AuditLogResponse::from).toList(),
                safePage, safeSize, result.getTotalElements());
    }
}
