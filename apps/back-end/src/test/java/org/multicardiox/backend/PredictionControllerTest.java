package org.multicardiox.backend;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.multicardiox.backend.controller.PredictionController;
import org.multicardiox.backend.model.PredictionResult;
import org.multicardiox.backend.repository.PredictionRepository;
import org.multicardiox.backend.service.PredictionService;
import org.multicardiox.backend.service.XaiService;
import org.multicardiox.backend.dto.PredictionRequest;
import org.multicardiox.backend.dto.PredictionResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.multicardiox.backend.config.SecurityConfig;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * Functional tests for PredictionController.
 *
 * Uses @WebMvcTest — repositories and services are mocked.
 */
@WebMvcTest(PredictionController.class)
@Import(SecurityConfig.class)
class PredictionControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private PredictionService predictionService;

    @MockBean
    private XaiService xaiService;

    @MockBean
    private PredictionRepository predictionRepository;

    private final ObjectMapper objectMapper = new ObjectMapper();

    // ─── Helper: build a sample PredictionResult ──────────────────────────────
    private PredictionResult buildRecord(int id, String patientName, String riskLevel, String report) {
        PredictionResult r = new PredictionResult();
        r.setId((long) id);
        r.setPatientName(patientName);
        r.setPatientId("P-" + id);
        r.setRiskLevel(riskLevel);
        r.setTimestamp(LocalDateTime.now());
        r.setReport(report);
        r.setShapData("[]");
        r.setAdvice("[]");
        r.setInputData("{}");
        return r;
    }

    // ─── POST /api/ai/predict ─────────────────────────────────────────────────

    @Test
    void predict_validRequest_returns200WithReport() throws Exception {
        // Mock ML service response
        PredictionResponse mockResponse = new PredictionResponse();
        PredictionResponse.DiseaseResult dr = new PredictionResponse.DiseaseResult();
        dr.setDisease("Hypertension");
        dr.setRisk_level("High Risk");
        dr.setProbability(0.85);
        mockResponse.setReport(List.of(dr));

        PredictionResponse.ShapItem si = new PredictionResponse.ShapItem();
        si.setFeature("Systolic_BP");
        si.setImpact(0.32);
        mockResponse.setXaiData(List.of(si));
        
        mockResponse.setAdvice(List.of("Monitor blood pressure regularly."));

        when(predictionService.getMultiLabelPrediction(any())).thenReturn(mockResponse);
        when(predictionRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        PredictionRequest request = new PredictionRequest();
        request.setAge(45);
        request.setGender("Male");
        request.setSystolicBp(130);
        request.setDiastolicBp(85);
        request.setChol(210);
        request.setGlucose(105.0);
        request.setThalach(72);
        request.setPatientUsername("tashi");

        mockMvc.perform(post("/api/ai/predict")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.report[0].disease").value("Hypertension"))
                .andExpect(jsonPath("$.report[0].risk_level").value("High Risk"));
    }

    // ─── GET /api/ai/predictions/all ─────────────────────────────────────────

    @Test
    @WithMockUser(roles = "DOCTOR")
    void getAllPredictions_returnsFullList() throws Exception {
        String highReport = "[{\"disease\":\"Hypertension\",\"risk_level\":\"High Risk\"}]";
        String lowReport  = "[{\"disease\":\"Heart Failure\",\"risk_level\":\"Low Risk\"}]";

        when(predictionRepository.findAllByOrderByTimestampDesc()).thenReturn(List.of(
                buildRecord(10, "tashi", "HIGH", highReport),
                buildRecord(8,  "joe01", "LOW",  lowReport)
        ));

        mockMvc.perform(get("/api/ai/predictions/all"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].patientName").value("tashi"))
                .andExpect(jsonPath("$[1].patientName").value("joe01"));
    }

    // ─── GET /api/ai/predictions/stats — distinct patient count ──────────────

    @Test
    @WithMockUser(roles = "DOCTOR")
    void getStats_totalPatients_isDistinctCount() throws Exception {
        // tashi has 2 records, joe01 has 1 → distinct = 2 patients
        String lowReport  = "[{\"disease\":\"Hypertension\",\"risk_level\":\"Low Risk\"}]";
        String highReport = "[{\"disease\":\"Hypertension\",\"risk_level\":\"High Risk\"}]";

        when(predictionRepository.findAllByOrderByTimestampDesc()).thenReturn(List.of(
                buildRecord(10, "tashi", "LOW",  lowReport),
                buildRecord(9,  "tashi", "HIGH", highReport), // second submission from same patient
                buildRecord(8,  "joe01", "LOW",  lowReport)
        ));

        mockMvc.perform(get("/api/ai/predictions/stats"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalPatients").value(2)); // NOT 3 (total records)
    }

    @Test
    @WithMockUser(roles = "DOCTOR")
    void getStats_highRiskCount_correctlyDerivedFromReport() throws Exception {
        String highReport   = "[{\"disease\":\"Hypertension\",\"risk_level\":\"High Risk\"}]";
        String mediumReport = "[{\"disease\":\"Atrial Fibrillation\",\"risk_level\":\"Medium Risk\"}]";
        String lowReport    = "[{\"disease\":\"Heart Failure\",\"risk_level\":\"Low Risk\"}]";

        when(predictionRepository.findAllByOrderByTimestampDesc()).thenReturn(List.of(
                buildRecord(1, "p1", "HIGH",   highReport),
                buildRecord(2, "p2", "MED",    mediumReport),
                buildRecord(3, "p3", "LOW",    lowReport)
        ));

        mockMvc.perform(get("/api/ai/predictions/stats"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.highRisk").value(1))
                .andExpect(jsonPath("$.mediumRisk").value(1))
                .andExpect(jsonPath("$.lowRisk").value(1))
                .andExpect(jsonPath("$.totalPatients").value(3));
    }

    // ─── GET /api/ai/predictions/my-history/{username} ───────────────────────

    @Test
    @WithMockUser(username = "tashi")
    void myHistory_returnsOnlyRequestingPatientsRecords() throws Exception {
        String report = "[{\"disease\":\"Hypertension\",\"risk_level\":\"Low Risk\"}]";
        PredictionResult tashiRecord = buildRecord(10, "tashi", "LOW", report);

        when(predictionRepository.findAllByPatientNameOrderByTimestampDesc("tashi"))
                .thenReturn(List.of(tashiRecord));

        mockMvc.perform(get("/api/ai/predictions/my-history/tashi"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].patientName").value("tashi"));
    }

    @Test
    @WithMockUser(username = "nobody")
    void myHistory_unknownPatient_returnsEmptyList() throws Exception {
        when(predictionRepository.findAllByPatientNameOrderByTimestampDesc("nobody"))
                .thenReturn(List.of());

        mockMvc.perform(get("/api/ai/predictions/my-history/nobody"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));
    }
}
