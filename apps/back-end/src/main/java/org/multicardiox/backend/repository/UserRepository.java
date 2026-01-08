package org.multicardiox.backend.repository;

import org.multicardiox.backend.model.Users;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface UserRepository extends JpaRepository<Users, Long> {
    // Finds a user by their email (for login)
    Optional<Users> findByEmail(String email);

    Optional<Users> findByUsername(String username);
}