package com.smartcampus.backend.admin;

import com.smartcampus.backend.admin.dto.AdminEquipmentResponse;
import com.smartcampus.backend.admin.dto.EquipmentRequest;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/admin/equipment")
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "Admin - Equipment")
public class AdminEquipmentController {

    private final AdminEquipmentService service;

    public AdminEquipmentController(AdminEquipmentService service) {
        this.service = service;
    }

    @GetMapping
    public List<AdminEquipmentResponse> list() {
        return service.list();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public AdminEquipmentResponse create(@Valid @RequestBody EquipmentRequest request,
                                         @AuthenticationPrincipal Jwt jwt) {
        return service.create(jwt.getSubject(), request);
    }

    @PutMapping("/{id}")
    public AdminEquipmentResponse rename(@PathVariable("id") Long id, @Valid @RequestBody EquipmentRequest request,
                                         @AuthenticationPrincipal Jwt jwt) {
        return service.rename(jwt.getSubject(), id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable("id") Long id, @AuthenticationPrincipal Jwt jwt) {
        service.delete(jwt.getSubject(), id);
    }
}
