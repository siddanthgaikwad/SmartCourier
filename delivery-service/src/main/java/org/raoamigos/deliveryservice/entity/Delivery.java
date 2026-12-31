package org.raoamigos.deliveryservice.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.Instant;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Delivery {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long customerId;

    private String customerEmail;

    @Column(nullable = false, unique = true)
    private String trackingNumber;

    private String senderName;

    @Column(name = "sender_phone")
    private String senderPhone;

    @Embedded
    @AttributeOverrides({
            @AttributeOverride(name = "street", column = @Column(name = "sender_street")),
            @AttributeOverride(name = "city", column = @Column(name = "sender_city")),
            @AttributeOverride(name = "state", column = @Column(name = "sender_state")),
            @AttributeOverride(name = "zipCode", column = @Column(name = "sender_zip_code"))
    })
    private Address senderAddress;

    private String receiverName;

    @Column(name = "receiver_phone")
    private String receiverPhone;

    @Embedded
    @AttributeOverrides({
            @AttributeOverride(name = "street", column = @Column(name = "receiver_street")),
            @AttributeOverride(name = "city", column = @Column(name = "receiver_city")),
            @AttributeOverride(name = "state", column = @Column(name = "receiver_state")),
            @AttributeOverride(name = "zipCode", column = @Column(name = "receiver_zip_code"))
    })
    private Address receiverAddress;

    @Embedded
    private PackageDetails packageDetails;

    private Double price;

    // VARCHAR, not MySQL ENUM: ddl-auto:update never widens an existing ENUM,
    // so a new enum value would fail with ERROR 1265 (data truncated).
    @Enumerated(EnumType.STRING)
    @Column(name = "payment_method", length = 32, columnDefinition = "varchar(32)")
    private PaymentMethod paymentMethod;

    @Enumerated(EnumType.STRING)
    @Column(name = "payment_status", length = 32, columnDefinition = "varchar(32)")
    private PaymentStatus paymentStatus;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", length = 32, columnDefinition = "varchar(32)")
    private DeliveryStatus status;

    /** User id of the assigned delivery agent (ROLE_DELIVERY_AGENT); null until assigned. */
    @Column(name = "assigned_agent_id")
    private Long assignedAgentId;

    /** Snapshot of the assigned agent's display name at assignment time. */
    @Column(name = "assigned_agent_name")
    private String assignedAgentName;

    @CreationTimestamp
    private Instant createdAt;

    @UpdateTimestamp
    private Instant updatedAt;
}