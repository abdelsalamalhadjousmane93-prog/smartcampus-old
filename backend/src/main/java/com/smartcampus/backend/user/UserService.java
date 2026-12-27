package com.smartcampus.backend.user;

import java.util.Optional;

/** Use cases around user accounts. Emails are expected to be normalized (trimmed, lower case). */
public interface UserService {

    Optional<User> findByEmail(String email);

    User getByEmail(String email);

    User getById(Long id);

    boolean emailExists(String email);

    /** Creates an active account with the STUDENT role. The password must already be encoded. */
    User createStudent(String firstName, String lastName, String email, String encodedPassword);
}
