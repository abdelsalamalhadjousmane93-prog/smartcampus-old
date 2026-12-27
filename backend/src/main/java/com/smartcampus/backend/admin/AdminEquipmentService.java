package com.smartcampus.backend.admin;

import com.smartcampus.backend.admin.dto.AdminEquipmentResponse;
import com.smartcampus.backend.admin.dto.EquipmentRequest;
import java.util.List;

public interface AdminEquipmentService {

    List<AdminEquipmentResponse> list();

    AdminEquipmentResponse create(String adminEmail, EquipmentRequest request);

    AdminEquipmentResponse rename(String adminEmail, Long id, EquipmentRequest request);

    /** Deletes an equipment type that is not assigned to any room. */
    void delete(String adminEmail, Long id);
}
