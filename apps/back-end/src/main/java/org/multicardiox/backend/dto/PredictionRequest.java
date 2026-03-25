package org.multicardiox.backend.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import com.fasterxml.jackson.annotation.JsonProperty;

@Data
@NoArgsConstructor
@AllArgsConstructor
/**
 * Represents a prediction request with various health parameters.
 */
public class PredictionRequest {
    @JsonProperty("age")
    private int age;

    @JsonProperty("gender")
    private String gender;

    @JsonProperty("systolicBp")
    private int systolicBp;         // Systolic Blood Pressure (mmHg)

    @JsonProperty("diastolicBp")
    private int diastolicBp;        // Diastolic Blood Pressure (mmHg)

    @JsonProperty("chol")
    private int chol;               // Total Cholesterol (mg/dL)

    @JsonProperty("glucose")
    private double glucose;         // Fasting Blood Glucose (mg/dL)

    @JsonProperty("thalach")
    private int thalach;            // Max Heart Rate (bpm)

    @JsonProperty("hba1c")
    private Double hba1c;           // HbA1c (%)

    @JsonProperty("creatinine")
    private Double creatinine;      // Creatinine (mg/dL)

    @JsonProperty("calcium")
    private Double calcium;         // Calcium (mg/dL)

    @JsonProperty("magnesium")
    private Double magnesium;       // Magnesium (mg/dL)

    @JsonProperty("potassium")
    private Double potassium;       // Potassium (mEq/L)

    @JsonProperty("sodium")
    private Double sodium;          // Sodium (mEq/L)

    @JsonProperty("bun")
    private Double bun;             // BUN (mg/dL)

    @JsonProperty("patientUsername")
    private String patientUsername; // Username of the patient submitting data
}