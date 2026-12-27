package com.smartcampus.backend.auth.dto;

/** Response of a successful login. {@code expiresIn} is expressed in seconds. */
public record AuthResponse(String accessToken, String tokenType, long expiresIn, UserResponse user) {
}
