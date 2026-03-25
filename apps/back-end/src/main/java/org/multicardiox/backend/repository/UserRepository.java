package org.multicardiox.backend.repository;

import org.multicardiox.backend.model.Users;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

/**
 * This interface represents a repository for User entities, extending JpaRepository.
 * It provides methods to find a user by email or username.
 */
public interface UserRepository extends JpaRepository<Users, Long> {
    // Finds a user by their email 
    Optional<Users> findByEmail(String email);

    // Finds a user by their username
    Optional<Users> findByUsername(String username);
}