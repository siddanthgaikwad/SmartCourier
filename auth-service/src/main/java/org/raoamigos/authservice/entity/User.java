package org.raoamigos.authservice.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.Instant;

@Entity
@Table(name = "users")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String username;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false)
    private String password;

    private String phone;
    private String street;
    private String city;
    private String state;
    private String zipCode;
    private String profileImagePath;

    // VARCHAR, not a MySQL ENUM: Hibernate ddl-auto=update creates an ENUM
    // from the values known at first boot and never alters it when a new
    // Role is added (ROLE_DELIVERY_AGENT failed with "Data truncated for
    // column 'role'"). Existing databases created with the ENUM column need
    // the one-time ALTER in db/manual/001_users_role_varchar.sql.
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 32, columnDefinition = "varchar(32) not null")
    private Role role;

    // ---- Profile Fields ----
    @Column(nullable = false)
    @Builder.Default
    private boolean active = true;

    @CreationTimestamp
    @Column(updatable = false)
    private Instant createdAt;

    @UpdateTimestamp
    private Instant updatedAt;
}