package org.raoamigos.authservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.raoamigos.authservice.entity.ActivityLog;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ActivityLogDTO {

    private Long id;
    private Long actorId;
    private String actorEmail;
    private String actorRole;
    private Long subjectId;
    private String subjectEmail;
    private String action;
    private String entityType;
    private String entityId;
    /**
     * Human display label for the entity, computed for the internal admin
     * activity view only (e.g. "Super Admin" (no number), "Admin ID-1", "Customer ID-2",
     * "Delivery Agent ID-1" — sequence within the role, not the database id;
     * "Delivery &lt;trackingNumber&gt;" for shipments). Null on other views.
     */
    private String entityLabel;
    /** Same role-sequence label for the actor, internal admin view only. */
    private String actorLabel;
    private String details;
    private Instant createdAt;

    public static ActivityLogDTO from(ActivityLog log) {
        return ActivityLogDTO.builder()
                .id(log.getId())
                .actorId(log.getActorId())
                .actorEmail(log.getActorEmail())
                .actorRole(log.getActorRole())
                .subjectId(log.getSubjectId())
                .subjectEmail(log.getSubjectEmail())
                .action(log.getAction())
                .entityType(log.getEntityType())
                .entityId(log.getEntityId())
                .details(log.getDetails())
                .createdAt(log.getCreatedAt())
                .build();
    }
}
