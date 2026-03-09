package org.multicardiox.backend.controller;

import org.multicardiox.backend.model.Users;
import org.multicardiox.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "https://multi-cardiox-frontend.vercel.app/") // http://localhost:5173
public class AuthController {

    @Autowired
    private UserRepository userRepository;

    // ── Login ────────────────────────────────────────────────────────────────
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> loginData) {
        String username = loginData.get("username");
        String password = loginData.get("password");

        Optional<Users> user = userRepository.findByUsername(username);

        if (user.isPresent() && user.get().getPassword().equals(password)) {
            return ResponseEntity.ok(Map.of(
                    "message", "Login Successful",
                    "role",    user.get().getRole(),
                    "email",   user.get().getEmail()
            ));
        } else {
            System.out.println("Login failed. User found: " + user.isPresent());
            return ResponseEntity.status(401).body(Map.of("message", "Invalid credentials"));
        }
    }

    // ── Register (Patient self-registration) ─────────────────────────────────
    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody Map<String, String> body) {
        String username = body.get("username");
        String email    = body.get("email");
        String password = body.get("password");

        // Basic validation
        if (username == null || username.isBlank() ||
            email    == null || email.isBlank()    ||
            password == null || password.isBlank()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Username, email and password are required."));
        }

        // Check for duplicate username
        if (userRepository.findByUsername(username).isPresent()) {
            return ResponseEntity.status(409)
                    .body(Map.of("message", "Username already taken. Please choose another."));
        }

        // Check for duplicate email
        if (userRepository.findByEmail(email).isPresent()) {
            return ResponseEntity.status(409)
                    .body(Map.of("message", "An account with this email already exists."));
        }

        // Create and save new patient user
        Users newUser = new Users();
        newUser.setUsername(username);
        newUser.setEmail(email);
        newUser.setPassword(password);  // Plain text — matches existing login logic
        newUser.setRole("PATIENT");     // Self-registration always creates a patient

        userRepository.save(newUser);

        return ResponseEntity.ok(Map.of(
                "message", "Account created successfully. You can now log in."
        ));
    }
}
