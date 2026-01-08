package org.multicardiox.backend.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;
import java.util.Map;

@RestController
@RequestMapping("/api/ai") // <--- This matches your React axios call
@CrossOrigin(origins = "http://localhost:5173") // <--- Allows React to talk to it
public class PredictionController {

    // The URL of your Python Flask Server
    private final String PYTHON_API_URL = "http://127.0.0.1:5000/predict";

    @PostMapping("/predict")
    public ResponseEntity<?> getPrediction(@RequestBody Map<String, Object> patientData) {

        System.out.println("⚡ Java received patient data: " + patientData);

        // 1. Create a "Messenger" (RestTemplate)
        RestTemplate restTemplate = new RestTemplate();

        try {
            // 2. Send the data to Python (Port 5000) and wait for the answer
            // postForObject(URL, DataToSend, ResponseType)
            Map<String, Object> aiResponse = restTemplate.postForObject(
                    PYTHON_API_URL,
                    patientData,
                    Map.class
            );

            System.out.println("✅ AI Response from Python: " + aiResponse);

            // 3. Send Python's answer back to React
            return ResponseEntity.ok(aiResponse);

        } catch (Exception e) {
            System.err.println("❌ Error communicating with Python AI: " + e.getMessage());
            return ResponseEntity.status(500).body(Map.of(
                    "error", "AI Service is down. Is app.py running?"
            ));
        }
    }
}