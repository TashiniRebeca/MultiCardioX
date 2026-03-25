package org.multicardiox.backend;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.multicardiox.backend.controller.PredictionController;
import org.multicardiox.backend.repository.PredictionRepository;
import org.multicardiox.backend.service.PredictionService;
import org.multicardiox.backend.service.XaiService;
import org.springframework.beans.factory.annotation.Autowired;
import org.multicardiox.backend.config.SecurityConfig;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Security Testing — MultiCardioX Backend
 * ========================================
 * 
 * This suite tests for common security vulnerabilities (Broken Access Control).
 * 
 * NOTE TO USER: These tests are designed to FAIL or show WARNINGS in the current 
 * implementation, as the API endpoints do not yet have @PreAuthorize guards.
 * Identifying these gaps is a key part of FYP Security Testing.
 */
@WebMvcTest(PredictionController.class)
@Import(SecurityConfig.class)
public class SecurityTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private PredictionService predictionService;

    @MockBean
    private XaiService xaiService;

    @MockBean
    private PredictionRepository predictionRepository;

    @Test
    @DisplayName("Security: Patient List Privacy Check")
    @WithMockUser(roles = "PATIENT") // Authenticated but NO doctor role
    void testGetAllPredictionsRequiresDoctorRole() throws Exception {
        /*
         * VULNERABILITY: Broken Access Control
         * EXPECTED: 403 Forbidden (unless doctor)
         * CURRENT: 200 OK (publicly accessible)
         */
        mockMvc.perform(get("/api/ai/predictions/all")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isForbidden()); // This is expected to FAIL currently
    }

    @Test
    @DisplayName("Security: Statistics Privacy Check")
    @WithMockUser(roles = "PATIENT") // Authenticated but NO doctor role
    void testGetStatsRequiresDoctorRole() throws Exception {
        /*
         * VULNERABILITY: Information Disclosure
         * Any user can see total patient counts and risk distributions.
         */
        mockMvc.perform(get("/api/ai/predictions/stats")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isForbidden()); // This is expected to FAIL currently
    }

    @Test
    @DisplayName("Security: Direct ID Access Check (IDOR)")
    @WithMockUser(roles = "PATIENT") // Authenticated but NO doctor role
    void testGetPredictionByIdRequiresAuthorization() throws Exception {
        /*
         * VULNERABILITY: Insecure Direct Object Reference (IDOR)
         * If an attacker guesses a Long ID, they can see private medical data.
         */
        mockMvc.perform(get("/api/ai/predictions/123")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isForbidden()); // This is expected to FAIL currently
    }

    @Test
    @DisplayName("Security: Username History Privacy")
    @WithMockUser(username = "legit_user") // User is 'legit_user', but tries to see 'some_other_patient'
    void testGetMyHistoryRequiresMatchingUser() throws Exception {
        /*
         * VULNERABILITY: Cross-User Data Access
         * User 'A' should not be able to see history of User 'B'.
         * In a secure system, we'd verify the JWT matches the {username} path variable.
         */
        mockMvc.perform(get("/api/ai/predictions/my-history/some_other_patient")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isForbidden()); // This is expected to FAIL currently
    }
}
