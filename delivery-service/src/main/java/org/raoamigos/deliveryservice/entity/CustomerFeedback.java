package org.raoamigos.deliveryservice.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.Instant;

/**
 * A support submission from a customer or delivery agent: either general
 * FEEDBACK (usually with a 1-5 rating) or an ISSUE the Admin team resolves.
 * Identity fields (customerId/customerName/customerEmail/submitterRole) are
 * snapshots taken from the gateway headers at submission time; customerId
 * holds the submitter's user id even when the submitter is a delivery agent.
 * Column names are pinned so db/seed/seed.sql can create the table with the
 * exact same shape before Hibernate does.
 */
@Entity
@Table(name = "customer_feedback")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CustomerFeedback {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "customer_id", nullable = false)
    private Long customerId;

    @Column(name = "customer_name")
    private String customerName;

    @Column(name = "customer_email")
    private String customerEmail;

    /** Canonical role of the submitter, e.g. ROLE_CUSTOMER / ROLE_DELIVERY_AGENT. */
    @Column(name = "submitter_role", length = 32)
    private String submitterRole;

    // VARCHAR, not a MySQL ENUM (same reason as auth-service users.role:
    // Hibernate ddl-auto=update never alters an ENUM when a value is added).
    @Enumerated(EnumType.STRING)
    @Column(name = "type", nullable = false, length = 32, columnDefinition = "varchar(32) not null")
    private FeedbackType type;

    /** Optional 1-5 star rating; null when the submitter did not rate. */
    @Column(name = "rating")
    private Integer rating;

    @Column(name = "subject", nullable = false, length = 120)
    private String subject;

    @Column(name = "message", nullable = false, columnDefinition = "TEXT")
    private String message;

    /** Optional shipment the submission is about, e.g. SC202600100. */
    @Column(name = "tracking_number", length = 32)
    private String trackingNumber;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 32, columnDefinition = "varchar(32) not null")
    @Builder.Default
    private FeedbackStatus status = FeedbackStatus.OPEN;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private Instant createdAt;

    /** Set when an Admin resolves the submission; null while OPEN. */
    @Column(name = "resolved_at")
    private Instant resolvedAt;
}
