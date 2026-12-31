package org.raoamigos.authservice.entity;

import com.fasterxml.jackson.annotation.JsonCreator;

public enum Role {

    ROLE_SUPER_ADMIN,
    ROLE_ADMIN,
    ROLE_CUSTOMER,
    ROLE_DELIVERY_AGENT;

    /**
     * Parses a role accepting both the canonical form ("ROLE_DELIVERY_AGENT")
     * and the short form ("DELIVERY_AGENT"), case-insensitively.
     * Returns null for null/blank input; throws IllegalArgumentException otherwise.
     */
    @JsonCreator
    public static Role fromString(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        String normalized = value.trim().toUpperCase();
        if (!normalized.startsWith("ROLE_")) {
            normalized = "ROLE_" + normalized;
        }
        try {
            return Role.valueOf(normalized);
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException(
                    "Invalid role: '" + value + "'. Valid roles: ROLE_SUPER_ADMIN, ROLE_ADMIN, "
                            + "ROLE_CUSTOMER, ROLE_DELIVERY_AGENT");
        }
    }
}
