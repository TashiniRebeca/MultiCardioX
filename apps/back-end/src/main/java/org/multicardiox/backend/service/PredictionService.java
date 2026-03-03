package org.multicardiox.backend.service;

import org.multicardiox.backend.dto.PredictionRequest;
import org.multicardiox.backend.dto.PredictionResponse;
import org.springframework.boot.web.client.RestTemplateBuilder;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

@Service
public class PredictionService {

    private final RestTemplate restTemplate;
    private final String PYTHON_API_URL = "https://rebecas-fyp-25-26.hf.space/predict";

    public PredictionService(RestTemplateBuilder restTemplateBuilder) {
        this.restTemplate = restTemplateBuilder.build();
    }

    public PredictionResponse getMultiLabelPrediction(PredictionRequest request) {
        try {
            return restTemplate.postForObject(PYTHON_API_URL, request, PredictionResponse.class);
        } catch (org.springframework.web.client.HttpStatusCodeException e) {
            throw new RuntimeException("ML Model Service Error (" + e.getStatusCode() + "): " + e.getResponseBodyAsString());
        } catch (Exception e) {
            throw new RuntimeException("ML Model Service is unreachable: " + e.getMessage());
        }
    }
}