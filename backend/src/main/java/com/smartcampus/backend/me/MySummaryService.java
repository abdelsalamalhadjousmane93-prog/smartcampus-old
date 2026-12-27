package com.smartcampus.backend.me;

import com.smartcampus.backend.me.dto.MySummaryResponse;

public interface MySummaryService {

    MySummaryResponse summary(String userEmail);
}
