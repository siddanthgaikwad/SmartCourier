package org.raoamigos.deliveryservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.raoamigos.deliveryservice.entity.CustomerFeedback;
import org.raoamigos.deliveryservice.entity.FeedbackStatus;
import org.raoamigos.deliveryservice.entity.FeedbackType;

import java.time.Instant;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FeedbackResponseDTO {

    private Long id;
    private Long customerId;
    private String customerName;
    private String customerEmail;
    private String submitterRole;
    private FeedbackType type;
    private Integer rating;
    private String subject;
    private String message;
    private String trackingNumber;
    private FeedbackStatus status;
    private Instant createdAt;
    private Instant resolvedAt;

    public static FeedbackResponseDTO from(CustomerFeedback feedback) {
        return FeedbackResponseDTO.builder()
                .id(feedback.getId())
                .customerId(feedback.getCustomerId())
                .customerName(feedback.getCustomerName())
                .customerEmail(feedback.getCustomerEmail())
                .submitterRole(feedback.getSubmitterRole())
                .type(feedback.getType())
                .rating(feedback.getRating())
                .subject(feedback.getSubject())
                .message(feedback.getMessage())
                .trackingNumber(feedback.getTrackingNumber())
                .status(feedback.getStatus())
                .createdAt(feedback.getCreatedAt())
                .resolvedAt(feedback.getResolvedAt())
                .build();
    }
}
