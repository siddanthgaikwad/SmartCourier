package org.raoamigos.authservice.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

/**
 * Body for POST /auth/activity/internal (called by other services).
 * The actor is taken from the X-User-Id / X-User-Email / X-User-Role
 * headers, never from this body, so a caller cannot forge another actor.
 * subjectId/subjectEmail optionally name the customer a shipment event
 * belongs to (used only to scope that customer's own shipment updates).
 * Suggested actions: SHIPMENT_CREATED, SHIPMENT_STATUS_CHANGED,
 * DELIVERY_ASSIGNED, DELIVERY_DELIVERED (free-form, stored upper-case).
 */
@Data
public class ActivityRecordRequestDTO {

    @NotBlank(message = "action is required")
    @Size(max = 64, message = "action must be at most 64 characters")
    private String action;

    @Size(max = 64, message = "entityType must be at most 64 characters")
    private String entityType;

    @Size(max = 64, message = "entityId must be at most 64 characters")
    private String entityId;

    @Size(max = 1000, message = "details must be at most 1000 characters")
    private String details;

    private Long subjectId;

    @Size(max = 255, message = "subjectEmail must be at most 255 characters")
    private String subjectEmail;
}
