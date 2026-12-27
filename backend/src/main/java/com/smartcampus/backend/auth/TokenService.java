package com.smartcampus.backend.auth;

import com.smartcampus.backend.user.User;

/** Issues access tokens. Abstracted so that the token technology can change without touching the login flow. */
public interface TokenService {

    String generateToken(User user);

    long expiresInSeconds();
}
