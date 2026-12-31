package org.raoamigos.authservice.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.Instant;

/**
 * One recorded action by an actor (user). Written by auth-service itself
 * (login, signup, user management) and by other services via
 * POST /auth/activity/internal (e.g. delivery-service shipment events),
 * so GET /auth/my-activity shows a user's activity across services.
 * actorId/entityId are plain values (no FK) so logs survive user deletion
 * and can reference entities owned by other services. subjectId/subjectEmail
 * optionally identify the customer a shipment event belongs to when an
 * employee performed the action; this lets the customer portal show only
 * that customer's shipment updates without exposing employee actor details.
 */
@Entity
@Table(name = "activity_log", indexes = {
        @Index(name = "idx_activity_log_actor_id", columnList = "actor_id"),
        @Index(name = "idx_activity_log_created_at", columnList = "created_at"),
        @Index(name = "idx_activity_log_action", columnList = "action"),
        @Index(name = "idx_activity_log_subject_id", columnList = "subject_id")
})
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ActivityLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "actor_id")
    private Long actorId;

    @Column(name = "actor_email")
    private String actorEmail;

    @Column(name = "actor_role")
    private String actorRole;

    @Column(name = "subject_id")
    private Long subjectId;

    @Column(name = "subject_email")
    private String subjectEmail;

    @Column(nullable = false, length = 64)
    private String action;

    @Column(name = "entity_type", length = 64)
    private String entityType;

    @Column(name = "entity_id", length = 64)
    private String entityId;

    @Column(length = 1000)
    private String details;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private Instant createdAt;
}
