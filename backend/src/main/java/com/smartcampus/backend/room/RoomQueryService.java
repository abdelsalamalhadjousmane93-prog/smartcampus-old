package com.smartcampus.backend.room;

import com.smartcampus.backend.common.web.PageResponse;
import com.smartcampus.backend.room.dto.EquipmentResponse;
import com.smartcampus.backend.room.dto.RoomResponse;
import java.util.List;

/** Read-only use cases of the room catalogue. */
public interface RoomQueryService {

    PageResponse<RoomResponse> search(RoomSearchCriteria criteria, int page, int size);

    /** @throws com.smartcampus.backend.common.exception.ResourceNotFoundException for unknown or inactive rooms */
    RoomResponse get(Long id);

    List<EquipmentResponse> listEquipment();
}
