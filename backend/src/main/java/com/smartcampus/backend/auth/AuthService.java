package com.smartcampus.backend.auth;

import com.smartcampus.backend.auth.dto.AuthResponse;
import com.smartcampus.backend.auth.dto.LoginRequest;
import com.smartcampus.backend.auth.dto.RegisterRequest;
import com.smartcampus.backend.auth.dto.UserResponse;

public interface AuthService {

    UserResponse register(RegisterRequest request);

    AuthResponse login(LoginRequest request);

    UserResponse currentUser(String email);
}
