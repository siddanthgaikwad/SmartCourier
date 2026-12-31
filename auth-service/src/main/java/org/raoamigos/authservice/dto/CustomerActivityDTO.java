package org.raoamigos.authservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

/**
 * Privacy-safe shipment update returned to the customer portal.
 * Deliberately contains no actor/employee id, email, role, or raw details.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CustomerActivityDTO {
    private Long id;
    private String action;
    private String trackingNumber;
    private String message;
    private Instant createdAt;
}
