package com.smartcampus.backend.room;

import com.smartcampus.backend.room.dto.EquipmentResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/equipment")
@Tag(name = "Rooms")
public class EquipmentController {

    private final RoomQueryService roomService;

    public EquipmentController(RoomQueryService roomService) {
        this.roomService = roomService;
    }

    /** Equipment list used by the catalogue filters. */
    @GetMapping
    public List<EquipmentResponse> list() {
        return roomService.listEquipment();
    }
}
