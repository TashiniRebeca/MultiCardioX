package org.multicardiox.backend.controller;

import org.multicardiox.backend.dto.PredictionRequest;
import org.multicardiox.backend.dto.PredictionResponse;
import org.multicardiox.backend.service.PredictionService;
import org.multicardiox.backend.service.XaiService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/ai")
@CrossOrigin(origins = {"https://multi-cardiox-frontend.vercel.app", "http://localhost:5173"})
public class PredictionController {

    @Autowired
    private PredictionService predictionService;

    @Autowired
    private XaiService xaiService;

    @PostMapping("/predict")
    public ResponseEntity<?> getPrediction(@RequestBody PredictionRequest request) {

        System.out.println("⚡ Java received structured data for patient: " + request.getAge());

        try {
            // 1. Call the service (which talks to Python app.py)
            // This now returns a structured PredictionResponse instead of a raw Map
            PredictionResponse aiResponse = predictionService.getMultiLabelPrediction(request);

            if (aiResponse == null) {
                return ResponseEntity.status(500).body(Map.of("error", "AI Service returned empty response"));
            }

            // 2. (Optional) If you want the Java Backend to format the XAI data
            // specifically for the frontend before sending it:
            List<Map<String, Object>> formattedXai = xaiService.formatXaiData(aiResponse.getXaiData());

            System.out.println("✅ AI Response Processed: " + (aiResponse.getReport() != null ? aiResponse.getReport().size() : 0) + " diseases detected.");
            
            if (aiResponse.getXaiData() != null) {
                System.out.println("✅ XAI Data Size: " + aiResponse.getXaiData().size());
                if (!aiResponse.getXaiData().isEmpty()) {
                     System.out.println("🔎 First Item Impact: " + aiResponse.getXaiData().get(0).getImpact());
                }
            } else {
                System.out.println("⚠️ XAI Data is NULL from Python Service");
            }

            // 3. Send the structured object back to React
            // React can now access: data.report and data.xaiData directly
            return ResponseEntity.ok(aiResponse);

        } catch (Exception e) {
            System.err.println("❌ Error in AI Pipeline: " + e.getMessage());
            return ResponseEntity.status(500).body(Map.of(
                    "error", "AI Pipeline failed",
                    "details", e.getMessage()
            ));
        }
    }
}