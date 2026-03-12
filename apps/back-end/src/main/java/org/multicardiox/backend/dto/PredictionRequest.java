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
    private Double hba1c;           // HbA1c (%)
    private Double creatinine;      // Creatinine (mg/dL)
    private Double calcium;         // Calcium (mg/dL)
    private Double magnesium;       // Magnesium (mg/dL)
    private Double potassium;       // Potassium (mEq/L)
    private Double sodium;          // Sodium (mEq/L)
    private Double bun;             // BUN (mg/dL)
    private String patientUsername; // Username of the patient submitting data
}