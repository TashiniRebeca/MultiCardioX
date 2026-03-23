package org.multicardiox.backend.service;

import org.multicardiox.backend.dto.PredictionResponse;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class XaiService {

    /**
     * Transforms internal model weights into a format digestible by the front-end visualization library.
     * Implements the clinical standard for risk color-coding: 
     * - Red (#FF4D4D) for factors that drive risk UP.
     * - Teal (#00CBA9) for protective factors that drive risk DOWN.
     */
    public List<Map<String, Object>> formatXaiData(List<PredictionResponse.ShapItem> rawData) {
        if (rawData == null || rawData.isEmpty()) {
            return new ArrayList<>();
        }

        return rawData.stream().map(item -> {
            Map<String, Object> chartData = new HashMap<>();
            chartData.put("feature", item.getFeature());
            chartData.put("impact", item.getImpact());
            chartData.put("value", item.getValue());
            chartData.put("advice", item.getAdvice());
            // Apply standardized clinical color-coding for rapid visual assessment.
            chartData.put("fill", item.getImpact() > 0 ? "#FF4D4D" : "#00CBA9");
            return chartData;
        }).collect(Collectors.toList());
    }
}