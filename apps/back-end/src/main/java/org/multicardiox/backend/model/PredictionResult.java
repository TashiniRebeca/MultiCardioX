package org.multicardiox.backend.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "prediction_results")
public class PredictionResult {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String patientId;

    private String patientName; // Display name / username of the patient

    /**
     * Aggregated risk summary. 
     * In a multi-label environment, this typically represents the 'ceiling' (highest) risk 
     * identified among all 6 comorbidities.
     */
    private String riskLevel;

    private LocalDateTime timestamp;

    /**
     * Serialized JSON payloads. 
     * We use TEXT columns to avoid strict schema constraints while the ML feature vector evolves.
     */
    @Column(columnDefinition = "TEXT")
    private String inputData; // Raw clinical vitals at time of submission.

    @Column(columnDefinition = "TEXT")
    private String shapData; // Post-processed XAI impact values.

    @Column(columnDefinition = "TEXT")
    private String report; // Full multi-label probability breakdown.

    @Column(columnDefinition = "TEXT")
    private String advice; // Dynamic medical guidance generated for the specific patient profile.
    
    // Default Constructor
    public PredictionResult() {}

    // Constructor (with patientName)
    public PredictionResult(String patientId, String patientName, String riskLevel, String inputData, String shapData, String report, String advice) {
        this.patientId = patientId;
        this.patientName = patientName;
        this.riskLevel = riskLevel;
        this.timestamp = LocalDateTime.now();
        this.inputData = inputData;
        this.shapData = shapData;
        this.report = report;
        this.advice = advice;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getPatientId() { return patientId; }
    public void setPatientId(String patientId) { this.patientId = patientId; }

    public String getPatientName() { return patientName; }
    public void setPatientName(String patientName) { this.patientName = patientName; }
    
    public String getRiskLevel() { return riskLevel; }
    public void setRiskLevel(String riskLevel) { this.riskLevel = riskLevel; }

    public LocalDateTime getTimestamp() { return timestamp; }
    public void setTimestamp(LocalDateTime timestamp) { this.timestamp = timestamp; }

    public String getInputData() { return inputData; }
    public void setInputData(String inputData) { this.inputData = inputData; }

    public String getShapData() { return shapData; }
    public void setShapData(String shapData) { this.shapData = shapData; }

    public String getReport() { return report; }
    public void setReport(String report) { this.report = report; }
    
    public String getAdvice() { return advice; }
    public void setAdvice(String advice) { this.advice = advice; }
}
