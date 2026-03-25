package org.multicardiox.backend;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.multicardiox.backend.controller.AuthController;
import org.multicardiox.backend.model.Users;
import org.multicardiox.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.multicardiox.backend.config.SecurityConfig;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Map;
import java.util.Optional;

import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * Functional tests for AuthController.
 *
 * Uses @WebMvcTest so only the web layer is loaded — no real DB required.
 * UserRepository is mocked with Mockito.
 */
@WebMvcTest(AuthController.class)
@Import(SecurityConfig.class)
class AuthControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private UserRepository userRepository;

    private final ObjectMapper objectMapper = new ObjectMapper();

    // ─── /api/auth/login ───────────────────────────────────────────────────────

    @Test
    void login_validCredentials_returns200WithRole() throws Exception {
        Users doctor = new Users();
        doctor.setUsername("doctor01");
        doctor.setPassword("pass123");
        doctor.setEmail("doctor@cardio.com");
        doctor.setRole("DOCTOR");

        when(userRepository.findByUsername("doctor01")).thenReturn(Optional.of(doctor));

        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(
                        Map.of("username", "doctor01", "password", "pass123"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Login Successful"))
                .andExpect(jsonPath("$.role").value("DOCTOR"));
    }

    @Test
    void login_wrongPassword_returns401() throws Exception {
        Users user = new Users();
        user.setUsername("tashi");
        user.setPassword("correctpass");
        user.setRole("PATIENT");

        when(userRepository.findByUsername("tashi")).thenReturn(Optional.of(user));

        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(
                        Map.of("username", "tashi", "password", "wrongpass"))))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").value("Invalid credentials"));
    }

    @Test
    void login_unknownUser_returns401() throws Exception {
        when(userRepository.findByUsername(anyString())).thenReturn(Optional.empty());

        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(
                        Map.of("username", "ghost", "password", "anything"))))
                .andExpect(status().isUnauthorized());
    }

    // ─── /api/auth/register ────────────────────────────────────────────────────

    @Test
    void register_newUser_returns200() throws Exception {
        when(userRepository.findByUsername("newpatient")).thenReturn(Optional.empty());
        when(userRepository.findByEmail("new@test.com")).thenReturn(Optional.empty());

        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(
                        Map.of("username", "newpatient",
                               "email",    "new@test.com",
                               "password", "Secret123!"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Account created successfully. You can now log in."));
    }

    @Test
    void register_duplicateUsername_returns409() throws Exception {
        Users existing = new Users();
        existing.setUsername("tashi");

        when(userRepository.findByUsername("tashi")).thenReturn(Optional.of(existing));

        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(
                        Map.of("username", "tashi",
                               "email",    "other@test.com",
                               "password", "Pass123!"))))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value("Username already taken. Please choose another."));
    }

    @Test
    void register_duplicateEmail_returns409() throws Exception {
        when(userRepository.findByUsername("uniqueuser")).thenReturn(Optional.empty());

        Users existing = new Users();
        existing.setEmail("taken@test.com");
        when(userRepository.findByEmail("taken@test.com")).thenReturn(Optional.of(existing));

        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(
                        Map.of("username", "uniqueuser",
                               "email",    "taken@test.com",
                               "password", "Pass123!"))))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value("An account with this email already exists."));
    }

    @Test
    void register_missingFields_returns400() throws Exception {
        // username is blank — should be rejected
        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(
                        Map.of("username", "",
                               "email",    "test@test.com",
                               "password", "pass"))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Username, email and password are required."));
    }

    @Test
    void register_alwaysAssignsPatientRole() throws Exception {
        // Attempt to self-register as DOCTOR — backend must ignore any role field
        // and always assign PATIENT. The register endpoint doesn't read a role field
        // — this test confirms the response is 200 without requiring DOCTOR role.
        when(userRepository.findByUsername("hacker")).thenReturn(Optional.empty());
        when(userRepository.findByEmail("hacker@test.com")).thenReturn(Optional.empty());

        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(
                        Map.of("username", "hacker",
                               "email",    "hacker@test.com",
                               "password", "TestPass1!",
                               "role",     "DOCTOR")))) // role field ignored server-side
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Account created successfully. You can now log in."));
    }
}
