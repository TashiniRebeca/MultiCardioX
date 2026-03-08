package org.multicardiox.backend.repository;

import org.multicardiox.backend.model.PredictionResult;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;


public interface PredictionRepository extends JpaRepository<PredictionResult, Long> {
    // Find the most recent prediction for a given patient ID
    Optional<PredictionResult> findTopByPatientIdOrderByTimestampDesc(String patientId);

    // Find the absolute most recent prediction (for "View Latest" feature)
    Optional<PredictionResult> findTopByOrderByTimestampDesc();

    // All predictions, newest first (for Patient List page)
    List<PredictionResult> findAllByOrderByTimestampDesc();

    // Count by risk level (case-insensitive) — for analytics stats
    long countByRiskLevelIgnoreCase(String riskLevel);

    // Find the most recent prediction for a specific patient USERNAME (for patient's own visualizations)
    Optional<PredictionResult> findTopByPatientNameOrderByTimestampDesc(String patientName);

    // Find ALL predictions for a specific patient USERNAME (history)
    List<PredictionResult> findAllByPatientNameOrderByTimestampDesc(String patientName);
}

