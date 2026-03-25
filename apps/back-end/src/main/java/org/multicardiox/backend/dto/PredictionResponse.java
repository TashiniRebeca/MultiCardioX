package org.multicardiox.backend.dto;

import java.util.List;
import lombok.Data;

@Data
/**
 * PredictionResponse class represents the response object containing disease prediction results, explainable AI data, and advice.
 */
public class PredictionResponse {
    private List<DiseaseResult> report; // Matches 'report' in your Visulizations.tsx
    private List<ShapItem> xaiData;     //BarCharts
    private List<String> advice;        // Actionable advice strings

    @Data
    public static class DiseaseResult {
        private String disease;
        private String risk_level;
        private double probability;
    }

    @Data
    public static class ShapItem {
        private String feature;
        private double impact;
        private double value;
        private String advice;
    }
}
