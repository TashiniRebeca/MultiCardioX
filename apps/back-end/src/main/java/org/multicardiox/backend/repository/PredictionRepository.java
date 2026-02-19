package org.multicardiox.backend.repository;

import org.multicardiox.backend.model.PredictionResult;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface PredictionRepository extends JpaRepository<PredictionResult, Long> {
    // Find the most recent prediction for a given patient ID
    // Find the most recent prediction for a given patient ID
    Optional<PredictionResult> findTopByPatientIdOrderByTimestampDesc(String patientId);

    // Find the absolute most recent prediction (for "View Latest" feature)
    Optional<PredictionResult> findTopByOrderByTimestampDesc();
}
