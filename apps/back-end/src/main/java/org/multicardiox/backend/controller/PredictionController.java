package org.multicardiox.backend.controller;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.multicardiox.backend.dto.PatientAnalyticsDTO;
import org.multicardiox.backend.dto.PredictionRequest;
import org.multicardiox.backend.dto.PredictionResponse;
import org.multicardiox.backend.model.PredictionResult;
import org.multicardiox.backend.repository.PredictionRepository;
import org.multicardiox.backend.service.PredictionService;
import org.multicardiox.backend.service.XaiService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/ai")
@CrossOrigin(origins = {"https://multi-cardiox-frontend.vercel.app", "http://localhost:5173", "http://localhost:3000"})
public class PredictionController {

    @Autowired
    private PredictionService predictionService;

    @Autowired
    private XaiService xaiService;

    @Autowired
    private PredictionRepository predictionRepository;

    private final ObjectMapper objectMapper = new ObjectMapper();

    // ─────────────────────────────────────────────────────────────
    //  POST /api/ai/predict  –  Run ML pipeline and save to DB
    // ─────────────────────────────────────────────────────────────
    @PostMapping("/predict")
    public ResponseEntity<?> getPrediction(@RequestBody PredictionRequest request) {

        System.out.println("⚡ Java received structured data for patient: " + request.getAge());

        try {
            PredictionResponse aiResponse = predictionService.getMultiLabelPrediction(request);

            if (aiResponse == null) {
                return ResponseEntity.status(500).body(Map.of("error", "AI Service returned empty response"));
            }

            System.out.println("✅ AI Response Processed: " +
                    (aiResponse.getReport() != null ? aiResponse.getReport().size() : 0) + " diseases detected.");

            // Save to DB
            if (predictionRepository != null) {
                try {
                    String inputJson  = objectMapper.writeValueAsString(request);
                    String shapJson   = objectMapper.writeValueAsString(aiResponse.getXaiData());
                    String reportJson = objectMapper.writeValueAsString(aiResponse.getReport());
                    String adviceJson = objectMapper.writeValueAsString(aiResponse.getAdvice());

                    // Determine overall risk level
                    // ML service returns strings like "High Risk" / "Medium Risk" / "Low Risk"
                    // so we use contains() instead of equalsIgnoreCase() for a robust match
                    String overallRisk = "Low";
                    if (aiResponse.getReport() != null) {
                        boolean hasHigh = aiResponse.getReport().stream().anyMatch(r ->
                                r.getRisk_level() != null && r.getRisk_level().toLowerCase().contains("high"));
                        boolean hasMedium = aiResponse.getReport().stream().anyMatch(r ->
                                r.getRisk_level() != null && r.getRisk_level().toLowerCase().contains("medium"));
                        if (hasHigh)        overallRisk = "High";
                        else if (hasMedium) overallRisk = "Medium";
                    }

                    // Use the username passed from the frontend, or fall back to a generated token
                    String patientUsername = (request.getPatientUsername() != null && !request.getPatientUsername().isBlank())
                            ? request.getPatientUsername()
                            : "Patient";
                    String patientId = "P-" + (System.currentTimeMillis() % 10000);

                    PredictionResult result = new PredictionResult(
                            patientId,
                            patientUsername,
                            overallRisk,
                            inputJson,
                            shapJson,
                            reportJson,
                            adviceJson
                    );

                    PredictionResult saved = predictionRepository.save(result);
                    System.out.println("💾 Saved to DB [id=" + saved.getId() + "] for patient: " + patientUsername);

                } catch (Exception dbEx) {
                    System.err.println("⚠️ Failed to save to DB: " + dbEx.getMessage());
                }
            }

            return ResponseEntity.ok(aiResponse);

        } catch (Exception e) {
            System.err.println("❌ Error in AI Pipeline: " + e.getMessage());
            return ResponseEntity.status(500).body(Map.of(
                    "error", "AI Pipeline failed",
                    "details", e.getMessage()
            ));
        }
    }

    // ─────────────────────────────────────────────────────────────
    //  GET /api/ai/predictions/stats  –  Aggregate analytics data
    // ─────────────────────────────────────────────────────────────
    @GetMapping("/predictions/stats")
    public ResponseEntity<?> getAnalyticsStats() {
        try {
            List<PredictionResult> all = predictionRepository.findAllByOrderByTimestampDesc();
            // Count DISTINCT patients (not total records — a patient may submit multiple times)
            long total = all.stream()
                    .map(PredictionResult::getPatientName)
                    .filter(name -> name != null && !name.isBlank())
                    .distinct()
                    .count();

            // Compute risk counts and comorbidities by parsing each record's report JSON.
            // We use contains() (not equalsIgnoreCase) because the ML service returns
            // "High Risk" / "Medium Risk" / "Low Risk" — not just "High" / "Medium" / "Low".
            long high = 0, medium = 0, low = 0;
            Map<String, Integer> comorbidities = new LinkedHashMap<>();

            Set<String> processedPatients = new HashSet<>();
            for (PredictionResult pr : all) {
                String patientName = pr.getPatientName();
                if (patientName == null || patientName.isBlank()) continue;

                // Only process the LATEST record for each unique patient
                if (processedPatients.contains(patientName)) continue;
                processedPatients.add(patientName);

                if (pr.getReport() == null || pr.getReport().isBlank()) {
                    low++; // treat missing report as low
                    continue;
                }
                try {
                    List<Map<String, Object>> reportItems = objectMapper.readValue(
                            pr.getReport(), new TypeReference<>() {});

                    boolean recordHasHigh   = false;
                    boolean recordHasMedium = false;

                    for (Map<String, Object> item : reportItems) {
                        String disease   = (String) item.get("disease");
                        String riskLevel = (String) item.get("risk_level");
                        if (riskLevel == null) continue;
                        String rl = riskLevel.toLowerCase();

                        if (rl.contains("high")) {
                            recordHasHigh = true;
                            // Count as comorbidity (latest state for this patient)
                            if (disease != null) comorbidities.merge(disease, 1, Integer::sum);
                        } else if (rl.contains("medium")) {
                            recordHasMedium = true;
                            if (disease != null) comorbidities.merge(disease, 1, Integer::sum);
                        }
                    }

                    // Determine overall risk for this patient from their latest record
                    if (recordHasHigh)        high++;
                    else if (recordHasMedium) medium++;
                    else                      low++;

                } catch (Exception ignored) {
                    low++;
                }
            }

            // Sort comorbidities by occurrence count descending, keep top 6
            Map<String, Integer> topComorbidities = comorbidities.entrySet().stream()
                    .sorted(Map.Entry.<String, Integer>comparingByValue().reversed())
                    .limit(6)
                    .collect(Collectors.toMap(
                            Map.Entry::getKey,
                            Map.Entry::getValue,
                            (e1, e2) -> e1,
                            LinkedHashMap::new
                    ));

            PatientAnalyticsDTO dto = new PatientAnalyticsDTO(total, high, medium, low, topComorbidities);
            return ResponseEntity.ok(dto);


        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of("error", "Failed to compute stats", "details", e.getMessage()));
        }
    }

    // ─────────────────────────────────────────────────────────────
    //  GET /api/ai/predictions/all  –  All records for Patient List
    // ─────────────────────────────────────────────────────────────
    @GetMapping("/predictions/all")
    public ResponseEntity<?> getAllPredictions() {
        try {
            List<PredictionResult> results = predictionRepository.findAllByOrderByTimestampDesc();
            return ResponseEntity.ok(results);
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of("error", "Failed to fetch predictions"));
        }
    }

    // ─────────────────────────────────────────────────────────────
    //  GET /api/ai/predictions/{id}  –  Single prediction by DB ID
    // ─────────────────────────────────────────────────────────────
    @GetMapping("/predictions/{id}")
    public ResponseEntity<?> getPredictionById(@PathVariable Long id) {
        return predictionRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    // ─────────────────────────────────────────────────────────────
    //  GET /api/ai/predictions/{patientId}/latest (kept for compat)
    // ─────────────────────────────────────────────────────────────
    @GetMapping("/predictions/{patientId}/latest")
    public ResponseEntity<?> getLatestPrediction(@PathVariable String patientId) {
        Optional<PredictionResult> result = predictionRepository.findTopByPatientIdOrderByTimestampDesc(patientId);
        return result.map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    // ─────────────────────────────────────────────────────────────
    //  GET /api/ai/predictions/latest  –  Global latest
    // ─────────────────────────────────────────────────────────────
    @GetMapping("/predictions/latest")
    public ResponseEntity<?> getGlobalLatestPrediction() {
        Optional<PredictionResult> result = predictionRepository.findTopByOrderByTimestampDesc();
        return result.map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    // ─────────────────────────────────────────────────────────────
    //  GET /api/ai/predictions/my-latest/{username}
    //  Patient's OWN latest prediction (for Visualizations page)
    // ─────────────────────────────────────────────────────────────
    @GetMapping("/predictions/my-latest/{username}")
    public ResponseEntity<?> getMyLatestPrediction(@PathVariable String username) {
        Optional<PredictionResult> result = predictionRepository.findTopByPatientNameOrderByTimestampDesc(username);
        return result.map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    // ─────────────────────────────────────────────────────────────
    //  GET /api/ai/predictions/my-history/{username}
    //  All of a patient's own predictions (for history view)
    // ─────────────────────────────────────────────────────────────
    @GetMapping("/predictions/my-history/{username}")
    public ResponseEntity<?> getMyPredictionHistory(@PathVariable String username) {
        List<PredictionResult> results = predictionRepository.findAllByPatientNameOrderByTimestampDesc(username);
        return ResponseEntity.ok(results);
    }
}
