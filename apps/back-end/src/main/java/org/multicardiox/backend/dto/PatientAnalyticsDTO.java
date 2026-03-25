package org.multicardiox.backend.dto;

import java.util.Map;

/**
 * This class is used to transfer patient analytics data between different layers of the application.
 */
public class PatientAnalyticsDTO {

    private long totalPatients;
    private long highRisk;
    private long mediumRisk;
    private long lowRisk;
    // Disease name -> occurrence count (from report JSON)
    private Map<String, Integer> topComorbidities;

    public PatientAnalyticsDTO() {}

    public PatientAnalyticsDTO(long totalPatients, long highRisk, long mediumRisk, long lowRisk,
                               Map<String, Integer> topComorbidities) {
        this.totalPatients = totalPatients;
        this.highRisk = highRisk;
        this.mediumRisk = mediumRisk;
        this.lowRisk = lowRisk;
        this.topComorbidities = topComorbidities;
    }

    public long getTotalPatients() { return totalPatients; }
    public void setTotalPatients(long totalPatients) { this.totalPatients = totalPatients; }

    public long getHighRisk() { return highRisk; }
    public void setHighRisk(long highRisk) { this.highRisk = highRisk; }

    public long getMediumRisk() { return mediumRisk; }
    public void setMediumRisk(long mediumRisk) { this.mediumRisk = mediumRisk; }

    public long getLowRisk() { return lowRisk; }
    public void setLowRisk(long lowRisk) { this.lowRisk = lowRisk; }

    public Map<String, Integer> getTopComorbidities() { return topComorbidities; }
    public void setTopComorbidities(Map<String, Integer> topComorbidities) { this.topComorbidities = topComorbidities; }
}
