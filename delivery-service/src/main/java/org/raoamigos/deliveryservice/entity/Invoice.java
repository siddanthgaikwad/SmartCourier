package org.raoamigos.deliveryservice.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.Instant;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Invoice {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String invoiceNumber;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "delivery_id", nullable = false)
    private Delivery delivery;

    @Column(nullable = false)
    private Double amount;

    @Column(nullable = false)
    private Double weightKg;

    // VARCHAR, not MySQL ENUM: ddl-auto:update never widens an existing ENUM,
    // so a new enum value would fail with ERROR 1265 (data truncated).
    @Enumerated(EnumType.STRING)
    @Column(name = "payment_method", nullable = false, length = 32, columnDefinition = "varchar(32) not null")
    private PaymentMethod paymentMethod;

    @Enumerated(EnumType.STRING)
    @Column(name = "payment_status", nullable = false, length = 32, columnDefinition = "varchar(32) not null")
    private PaymentStatus paymentStatus;

    private Instant paidAt;

    @CreationTimestamp
    private Instant createdAt;
}
