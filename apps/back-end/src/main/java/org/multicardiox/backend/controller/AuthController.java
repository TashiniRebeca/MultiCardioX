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

    // Login Endpoint
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> loginData) {
        String username = loginData.get("username");
        String password = loginData.get("password");

        Optional<Users> user = userRepository.findByUsername(username);

        if (user.isPresent() && user.get().getPassword().equals(password)) {
            // Success! Return the user role (Doctor/Patient)
            return ResponseEntity.ok(Map.of(
                    "message", "Login Successful",
                    "role", user.get().getRole(),
                    "email", user.get().getEmail()
            ));
        } else {
            System.out.println("Login failed. User found: " + user.isPresent());
            return ResponseEntity.status(401).body(Map.of("message", "Invalid credentials"));
        }
    }

    // Quick test endpoint to create a dummy user for the demo
    @PostMapping("/register-test")
    public Users createTestUser(@RequestBody Users user) {
        return userRepository.save(user);
    }
}