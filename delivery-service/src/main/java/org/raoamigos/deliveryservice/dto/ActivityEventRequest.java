package org.raoamigos.deliveryservice.dto;

import lombok.Data;
import lombok.NoArgsConstructor;

/** Payload sent to auth-service POST /auth/activity/internal */
@Data
@NoArgsConstructor
public class ActivityEventRequest {
    private String action;
    private String entityType;
    private String entityId;
    private String details;
    /** Customer who owns the shipment (subject), not the acting employee. */
    private Long subjectId;
    private String subjectEmail;

    public ActivityEventRequest(String action, String entityType, String entityId, String details) {
        this(action, entityType, entityId, details, null, null);
    }

    public ActivityEventRequest(String action, String entityType, String entityId, String details,
                                Long subjectId, String subjectEmail) {
        this.action = action;
        this.entityType = entityType;
        this.entityId = entityId;
        this.details = details;
        this.subjectId = subjectId;
        this.subjectEmail = subjectEmail;
    }
}
