package org.multicardiox.backend.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.multicardiox.backend.dto.PredictionRequest;
import org.multicardiox.backend.dto.PredictionResponse;
import org.multicardiox.backend.model.PredictionResult;
import org.multicardiox.backend.repository.PredictionRepository;
import org.multicardiox.backend.service.PredictionService;
import org.multicardiox.backend.service.XaiService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;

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

    @PostMapping("/predict")
    public ResponseEntity<?> getPrediction(@RequestBody PredictionRequest request) {

        System.out.println("⚡ Java received structured data for patient: " + request.getAge());

        try {
            // 1. Call the service (which talks to Python app.py)
            PredictionResponse aiResponse = predictionService.getMultiLabelPrediction(request);

            if (aiResponse == null) {
                return ResponseEntity.status(500).body(Map.of("error", "AI Service returned empty response"));
            }

            // 2. Format XAI data (optional, currently passed as-is)
            // List<Map<String, Object>> formattedXai = xaiService.formatXaiData(aiResponse.getXaiData());

            System.out.println("✅ AI Response Processed: " + (aiResponse.getReport() != null ? aiResponse.getReport().size() : 0) + " diseases detected.");
            
            // 3. Save to Database
            if (predictionRepository != null) {
                try {
                    String inputJson = objectMapper.writeValueAsString(request);
                    String shapJson = objectMapper.writeValueAsString(aiResponse.getXaiData());
                    String reportJson = objectMapper.writeValueAsString(aiResponse.getReport());
                    String adviceJson = objectMapper.writeValueAsString(aiResponse.getAdvice());
                    
                    // Determine overall risk level (simple logic: if any High, then High, else if any Medium, etc.)
                    String overallRisk = "Low"; 
                    if (aiResponse.getReport() != null) {
                        boolean hasHigh = aiResponse.getReport().stream().anyMatch(r -> "High".equalsIgnoreCase(r.getRisk_level()));
                        boolean hasMedium = aiResponse.getReport().stream().anyMatch(r -> "Medium".equalsIgnoreCase(r.getRisk_level()));
                        if (hasHigh) overallRisk = "High";
                        else if (hasMedium) overallRisk = "Medium";
                    }

                    // Use a temporary Patient ID since we don't have Auth context for patient login yet
                    // In a real app, get this from the session or the request
                    String patientId = "P-" + (System.currentTimeMillis() % 10000); 

                    PredictionResult result = new PredictionResult(
                        patientId, 
                        overallRisk, 
                        inputJson, 
                        shapJson, 
                        reportJson,
                        adviceJson
                    );
                    
                    PredictionResult saved = predictionRepository.save(result);
                    System.out.println("💾 Saved Prediction to DB with ID: " + saved.getId() + " for Patient: " + patientId);
                    
                    // Attach the generated ID to the response so frontend can query it
                    // We can add a field to PredictionResponse or just rely on 'latest' endpoint
                
                } catch (Exception dbEx) {
                    System.err.println("⚠️ Failed to save to DB: " + dbEx.getMessage());
                    // Don't fail the request just because DB save failed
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

    @GetMapping("/predictions/{patientId}/latest")
    public ResponseEntity<?> getLatestPrediction(@PathVariable String patientId) {
        Optional<PredictionResult> result = predictionRepository.findTopByPatientIdOrderByTimestampDesc(patientId);
        return result.map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @GetMapping("/predictions/latest")
    public ResponseEntity<?> getGlobalLatestPrediction() {
        Optional<PredictionResult> result = predictionRepository.findTopByOrderByTimestampDesc();
        return result.map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }
}