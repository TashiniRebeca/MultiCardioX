package org.multicardiox.backend.dto;

import lombok.Data;

@Data
public class PredictionRequest {
    private int age;
    private String gender;
    private String cp;          // Chest Pain Type
    private int trestbps;      // Resting Blood Pressure
    private int chol;          // Cholesterol
    private String fbs;        // Fasting Blood Sugar
    private int thalach;       // Max Heart Rate
    private String exang;      // Exercise Induced Angina
    private String patientUsername; // Optional: username of the patient submitting data
}