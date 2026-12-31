package org.raoamigos.deliveryservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

/**
 * Admin / Super Admin reports summary (GET /deliveries/reports/summary).
 * Money values are in INR, rounded to 2 decimals. averageRating is 0.0 when
 * no submission carries a rating yet.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ReportSummaryDTO {

    /** Sum of PAID invoice amounts. */
    private double totalIncome;

    /** Sum of UNPAID + PENDING invoice amounts. */
    private double pendingIncome;

    private long totalDeliveries;
    private long deliveredCount;

    /** Delivery count per DeliveryStatus name; every status is present. */
    private Map<String, Long> byStatus;

    /** Per-customer rollup, highest totalSpent first. */
    private List<CustomerSummary> customers;

    private long totalFeedback;
    private long openFeedback;
    private long openIssues;
    private double averageRating;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class CustomerSummary {
        private String customerEmail;
        /** Sender name from the customer's most recent delivery. */
        private String customerName;
        private long deliveries;
        /** Sum of the customer's PAID invoice amounts. */
        private double totalSpent;
    }
}
