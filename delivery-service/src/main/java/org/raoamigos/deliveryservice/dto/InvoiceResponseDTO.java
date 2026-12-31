package org.raoamigos.deliveryservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class InvoiceResponseDTO {

    private String invoiceNumber;
    private String trackingNumber;
    private Double amount;
    private Double weightKg;
    private String paymentMethod;
    private String paymentStatus;
    private String senderName;
    private String senderPhone;
    private String senderStreet;
    private String senderCity;
    private String senderState;
    private String senderZipCode;
    private String receiverName;
    private String receiverPhone;
    private String receiverStreet;
    private String receiverCity;
    private String receiverState;
    private String receiverZipCode;
    private String description;
    private Instant createdAt;
    private Instant paidAt;
    private Long assignedAgentId;
    private String assignedAgentName;
}
