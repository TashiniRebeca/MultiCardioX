package org.multicardiox.backend.dto;

import lombok.Data;

@Data
public class PredictionRequest {
    private int age;
    private String gender;
    private int systolicBp;         // Systolic Blood Pressure (mmHg)
    private int diastolicBp;        // Diastolic Blood Pressure (mmHg)
    private int chol;               // Total Cholesterol (mg/dL)
    private double glucose;         // Fasting Blood Glucose (mg/dL) — continuous
    private int thalach;            // Max Heart Rate (bpm)
    private String patientUsername; // Username of the patient submitting data
    //private String exang;      // Exercise Induced Angina
}