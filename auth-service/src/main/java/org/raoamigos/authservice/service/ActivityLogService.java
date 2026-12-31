package org.raoamigos.authservice.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.raoamigos.authservice.dto.ActivityLogDTO;
import org.raoamigos.authservice.dto.CustomerActivityDTO;
import org.raoamigos.authservice.entity.ActivityLog;
import org.raoamigos.authservice.entity.Role;
import org.raoamigos.authservice.entity.User;
import org.raoamigos.authservice.repository.ActivityLogRepository;
import org.raoamigos.authservice.repository.UserRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.EnumMap;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * Records and reads user activity. record(...) never throws: activity
 * logging must not break the business action it describes. It runs in its
 * own transaction (REQUIRES_NEW) so a logging failure cannot mark the
 * caller's transaction rollback-only.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class ActivityLogService {

    public static final int DEFAULT_LIMIT = 100;
    public static final int MAX_LIMIT = 500;

    private final ActivityLogRepository activityLogRepository;
    private final UserRepository userRepository;

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public ActivityLogDTO record(Long actorId, String actorEmail, String actorRole,
                                 String action, String entityType, String entityId, String details) {
        return record(actorId, actorEmail, actorRole, action, entityType, entityId, details, null, null);
    }

    /**
     * Record with an optional subject (the customer a shipment event belongs
     * to). The actor remains the employee/customer who performed the action;
     * subject fields are only used to scope the customer's own updates.
     */
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public ActivityLogDTO record(Long actorId, String actorEmail, String actorRole,
                                 String action, String entityType, String entityId, String details,
                                 Long subjectId, String subjectEmail) {
        try {
            if (action == null || action.isBlank()) {
                log.warn("Skipping activity record with blank action (actorId={})", actorId);
                return null;
            }
            ActivityLog entry = ActivityLog.builder()
                    .actorId(actorId)
                    .actorEmail(trimToNull(actorEmail))
                    .actorRole(normalizeRole(actorRole))
                    .subjectId(subjectId)
                    .subjectEmail(trimToNull(subjectEmail))
                    .action(action.trim().toUpperCase())
                    .entityType(trimToNull(entityType))
                    .entityId(trimToNull(entityId))
                    .details(truncate(details, 1000))
                    .build();
            return ActivityLogDTO.from(activityLogRepository.save(entry));
        } catch (Exception e) {
            log.warn("Failed to record activity action={} actorId={}: {}", action, actorId, e.getMessage());
            return null;
        }
    }

    /**
     * Convenience overload when the acting user entity is at hand.
     * Note: this self-invokes record(...), so the REQUIRES_NEW transaction
     * does not apply; callers inside a transaction should use the 7-arg form.
     */
    public ActivityLogDTO record(User actor, String action, String entityType, String entityId, String details) {
        if (actor == null) {
            return record(null, null, null, action, entityType, entityId, details);
        }
        return record(actor.getId(), actor.getEmail(),
                actor.getRole() != null ? actor.getRole().name() : null,
                action, entityType, entityId, details);
    }

    /**
     * Latest-first activity for the internal admin view, optionally filtered
     * by actor id/email and/or action. DTOs carry computed display labels:
     * a USER entity/actor is shown as "&lt;Role&gt; ID-&lt;n&gt;" where n is the
     * account's sequence within its (current) role by creation order — e.g.
     * "Admin ID-1", "Admin ID-2", "Customer ID-1", "Delivery Agent ID-1".
     * Super Admin carries no number at all: just "Super Admin". Deleted accounts show
     * "&lt;Role&gt; (deleted)" with no invented sequence. Shipment entities
     * show "Delivery &lt;trackingNumber&gt;". Labels are computed here only;
     * the customer view stays privacy-safe and label-free.
     */
    public List<ActivityLogDTO> getActivity(Long actorId, String actorEmail, String action, int limit) {
        String normalizedAction = (action == null || action.isBlank()) ? null : action.trim().toUpperCase();
        List<ActivityLog> logs = activityLogRepository
                .findFiltered(actorId, trimToNull(actorEmail), normalizedAction, PageRequest.of(0, clampLimit(limit)));
        Map<Long, String> userLabels = roleSequenceLabels(logs);
        return logs.stream().map(log -> {
            ActivityLogDTO dto = ActivityLogDTO.from(log);
            dto.setEntityLabel(entityLabel(log, userLabels));
            dto.setActorLabel(actorLabel(log, userLabels));
            return dto;
        }).collect(Collectors.toList());
    }

    /**
     * Map of user id -&gt; "&lt;Role&gt; ID-&lt;sequence within role&gt;"
     * (Super Admin: no sequence, just "Super Admin") for every
     * user referenced as actor or USER entity in {@code logs}. Sequence is
     * creation order (createdAt, then id) among current accounts of the
     * same role, so gaps from deleted/reset accounts never leak into the
     * display (database ids 4/5/6 display as Super Admin / Customer ID-1 /
     * Admin ID-1). A role change re-sequences the account in its new role.
     */
    private Map<Long, String> roleSequenceLabels(List<ActivityLog> logs) {
        Set<Long> referencedIds = new HashSet<>();
        for (ActivityLog log : logs) {
            if (log.getActorId() != null) referencedIds.add(log.getActorId());
            Long entityUserId = userEntityId(log);
            if (entityUserId != null) referencedIds.add(entityUserId);
        }
        if (referencedIds.isEmpty() || userRepository == null) {
            return Map.of();
        }
        Set<Role> roles = new HashSet<>();
        for (User user : userRepository.findAllById(referencedIds)) {
            if (user.getRole() != null) roles.add(user.getRole());
        }
        if (roles.isEmpty()) {
            return Map.of();
        }
        Map<Role, List<User>> byRole = new EnumMap<>(Role.class);
        for (User user : userRepository.findByRoleIn(new ArrayList<>(roles))) {
            if (user.getRole() != null) {
                byRole.computeIfAbsent(user.getRole(), r -> new ArrayList<>()).add(user);
            }
        }
        Map<Long, String> labels = new HashMap<>();
        byRole.forEach((role, users) -> {
            users.sort(Comparator
                    .comparing(User::getCreatedAt, Comparator.nullsLast(Comparator.naturalOrder()))
                    .thenComparing(User::getId, Comparator.nullsLast(Comparator.naturalOrder())));
            for (int i = 0; i < users.size(); i++) {
                labels.put(users.get(i).getId(), role == Role.ROLE_SUPER_ADMIN
                        ? roleDisplayName(role)
                        : roleDisplayName(role) + " ID-" + (i + 1));
            }
        });
        return labels;
    }

    private static String entityLabel(ActivityLog log, Map<Long, String> userLabels) {
        Long entityUserId = userEntityId(log);
        if (entityUserId != null) {
            String label = userLabels.get(entityUserId);
            if (label != null) return label;
            // Account no longer exists: show its role, never a made-up number.
            Role role = inferEntityRole(log);
            return role != null ? roleDisplayName(role) + " (deleted)" : "User (deleted)";
        }
        if ("USER".equalsIgnoreCase(log.getEntityType())) {
            return log.getEntityId() == null ? "User" : "User " + log.getEntityId();
        }
        if (log.getEntityType() == null) {
            return log.getEntityId();
        }
        String type = titleCase(log.getEntityType());
        return log.getEntityId() == null ? type : type + " " + log.getEntityId();
    }

    private static String actorLabel(ActivityLog log, Map<Long, String> userLabels) {
        if (log.getActorId() == null) return null;
        String label = userLabels.get(log.getActorId());
        if (label != null) return label;
        Role role = parseRole(log.getActorRole());
        return role != null ? roleDisplayName(role) + " (deleted)" : null;
    }

    /** Numeric user id when the entity is a USER, else null. */
    private static Long userEntityId(ActivityLog log) {
        if (!"USER".equalsIgnoreCase(log.getEntityType()) || log.getEntityId() == null) {
            return null;
        }
        try {
            return Long.parseLong(log.getEntityId().trim());
        } catch (NumberFormatException e) {
            return null;
        }
    }

    /** Role of a deleted USER entity, from the action/details/actor recorded with it. */
    private static Role inferEntityRole(ActivityLog log) {
        String action = log.getAction() == null ? "" : log.getAction().toUpperCase();
        switch (action) {
            case "SIGNUP" -> { return Role.ROLE_CUSTOMER; }
            case "ADMIN_CREATED" -> { return Role.ROLE_ADMIN; }
            case "DELIVERY_AGENT_CREATED" -> { return Role.ROLE_DELIVERY_AGENT; }
            default -> { /* fall through to details/actor */ }
        }
        if (log.getDetails() != null) {
            // Details name the entity's role first, e.g. "ROLE_ADMIN logged in",
            // "Created ROLE_ADMIN account for ...", "Deleted ROLE_CUSTOMER account ...".
            Role first = null;
            int firstIndex = Integer.MAX_VALUE;
            for (Role role : Role.values()) {
                int index = log.getDetails().indexOf(role.name());
                if (index >= 0 && index < firstIndex) {
                    first = role;
                    firstIndex = index;
                }
            }
            if (first != null) return first;
        }
        Long entityUserId = userEntityId(log);
        if (entityUserId != null && entityUserId.equals(log.getActorId())) {
            return parseRole(log.getActorRole());
        }
        return null;
    }

    private static Role parseRole(String role) {
        if (role == null || role.isBlank()) return null;
        try {
            return Role.fromString(role);
        } catch (IllegalArgumentException e) {
            return null;
        }
    }

    static String roleDisplayName(Role role) {
        return switch (role) {
            case ROLE_SUPER_ADMIN -> "Super Admin";
            case ROLE_ADMIN -> "Admin";
            case ROLE_CUSTOMER -> "Customer";
            case ROLE_DELIVERY_AGENT -> "Delivery Agent";
        };
    }

    private static String titleCase(String value) {
        String lower = value.trim().toLowerCase().replace('_', ' ');
        return lower.isEmpty() ? lower
                : Character.toUpperCase(lower.charAt(0)) + lower.substring(1);
    }

    /** Latest-first activity for one actor (agent/admin internal views). */
    public List<ActivityLogDTO> getMyActivity(Long actorId, int limit) {
        return activityLogRepository
                .findByActorIdOrderByCreatedAtDescIdDesc(actorId, PageRequest.of(0, clampLimit(limit)))
                .stream().map(ActivityLogDTO::from).collect(Collectors.toList());
    }

    /**
     * Privacy-safe customer view: only the customer's own shipment booking,
     * status and delivered updates, in friendly wording. No login/signup,
     * assignment, employee/user ids, actor email/role, or raw internal details.
     */
    public List<CustomerActivityDTO> getCustomerActivity(Long customerId, int limit) {
        return activityLogRepository
                .findCustomerShipmentActivity(customerId, PageRequest.of(0, clampLimit(limit)))
                .stream()
                .filter(log -> isRealCustomerShipmentEvent(log, customerId))
                .map(ActivityLogService::toCustomerActivity).collect(Collectors.toList());
    }

    /**
     * A customer-visible update must be a real shipment event for this
     * customer: allow-listed action, a tracking number on a
     * DELIVERY/SHIPMENT entity, and ownership via subjectId (current
     * events) or, for legacy SHIPMENT_CREATED rows, the customer as actor.
     * Legacy generic rows without a tracking number/subject shipment are
     * dropped, so a customer with no shipments sees an empty activity.
     */
    static boolean isRealCustomerShipmentEvent(ActivityLog log, Long customerId) {
        if (log == null || customerId == null) return false;
        String action = log.getAction() == null ? "" : log.getAction().trim().toUpperCase();
        if (!action.equals("SHIPMENT_CREATED") && !action.equals("STATUS_CHANGED")
                && !action.equals("DELIVERED")) {
            return false;
        }
        if (log.getEntityId() == null || log.getEntityId().isBlank()) return false;
        String entityType = log.getEntityType() == null ? "" : log.getEntityType().trim().toUpperCase();
        if (!entityType.equals("DELIVERY") && !entityType.equals("SHIPMENT")) return false;
        if (customerId.equals(log.getSubjectId())) return true;
        return action.equals("SHIPMENT_CREATED") && customerId.equals(log.getActorId());
    }

    static CustomerActivityDTO toCustomerActivity(ActivityLog log) {
        return CustomerActivityDTO.builder()
                .id(log.getId())
                .action(log.getAction())
                .trackingNumber(log.getEntityId())
                .message(customerMessage(log))
                .createdAt(log.getCreatedAt())
                .build();
    }

    private static String customerMessage(ActivityLog log) {
        return switch (log.getAction()) {
            case "SHIPMENT_CREATED" -> "Your shipment was booked.";
            case "DELIVERED" -> "Your shipment was delivered.";
            case "STATUS_CHANGED" -> statusMessage(log.getDetails());
            default -> "Your shipment was updated.";
        };
    }

    private static String statusMessage(String details) {
        String status = details == null ? "" : details.toUpperCase();
        if (status.contains("OUT_FOR_DELIVERY")) return "Your shipment is out for delivery.";
        if (status.contains("IN_TRANSIT")) return "Your shipment is in transit.";
        if (status.contains("PICKED_UP")) return "Your shipment was picked up.";
        if (status.contains("DELIVERED")) return "Your shipment was delivered.";
        if (status.contains("BOOKED")) return "Your shipment was booked.";
        if (status.contains("DELAYED")) return "Your shipment is delayed.";
        if (status.contains("FAILED")) return "Delivery could not be completed. We will update you soon.";
        if (status.contains("RETURNED")) return "Your shipment is being returned.";
        if (status.contains("DRAFT")) return "Your shipment draft was saved.";
        return "Your shipment status was updated.";
    }

    static int clampLimit(int limit) {
        if (limit <= 0) return DEFAULT_LIMIT;
        return Math.min(limit, MAX_LIMIT);
    }

    private static String normalizeRole(String role) {
        String trimmed = trimToNull(role);
        if (trimmed == null) return null;
        String upper = trimmed.toUpperCase();
        return upper.startsWith("ROLE_") ? upper : "ROLE_" + upper;
    }

    private static String trimToNull(String value) {
        return (value == null || value.isBlank()) ? null : value.trim();
    }

    private static String truncate(String value, int max) {
        if (value == null) return null;
        return value.length() <= max ? value : value.substring(0, max);
    }
}
