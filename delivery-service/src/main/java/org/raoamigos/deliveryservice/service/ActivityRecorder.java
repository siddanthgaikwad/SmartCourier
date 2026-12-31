package org.raoamigos.deliveryservice.service;

import lombok.extern.slf4j.Slf4j;
import org.raoamigos.deliveryservice.dto.ActivityEventRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

import java.util.concurrent.CompletableFuture;
import java.util.concurrent.Executor;

/**
 * Fire-and-forget activity recording to auth-service
 * (POST {auth-service.base-url}/auth/activity/internal).
 *
 * Actor headers X-User-Id / X-User-Email / X-User-Role are taken from the
 * current security context (populated by HeaderAuthenticationFilter from the
 * gateway headers; email is carried in Authentication#getDetails), falling
 * back to explicitly supplied actor values. Any failure is logged and
 * swallowed: recording must never fail the main operation.
 */
@Slf4j
@Component
public class ActivityRecorder {

    public static final String ENTITY_TYPE_DELIVERY = "DELIVERY";

    private final RestTemplate restTemplate;
    private final String baseUrl;
    private final Executor executor;

    @Autowired
    public ActivityRecorder(RestTemplate restTemplate,
                            @Value("${auth-service.base-url:http://auth-service}") String baseUrl) {
        this(restTemplate, baseUrl, task -> CompletableFuture.runAsync(task));
    }

    ActivityRecorder(RestTemplate restTemplate, String baseUrl, Executor executor) {
        this.restTemplate = restTemplate;
        this.baseUrl = baseUrl != null && baseUrl.endsWith("/")
                ? baseUrl.substring(0, baseUrl.length() - 1) : baseUrl;
        this.executor = executor;
    }

    /** Record using the actor from the current security context, if any. */
    public void record(String action, String entityId, String details) {
        record(action, entityId, details, null, null, null);
    }

    /**
     * Record a shipment event for the owning customer. The actor still comes
     * from the security context (admin/agent/customer who acted); subject is
     * only used by auth-service to scope the customer's own shipment updates.
     */
    public void recordForCustomer(String action, String entityId, String details,
                                  Long customerId, String customerEmail) {
        record(action, entityId, details, null, null, null, customerId, customerEmail);
    }

    /**
     * Record an activity. Explicit actor values are only used for fields the
     * security context does not provide.
     */
    public void record(String action, String entityId, String details,
                       Long actorId, String actorEmail, String actorRole) {
        record(action, entityId, details, actorId, actorEmail, actorRole, null, null);
    }

    public void record(String action, String entityId, String details,
                       Long actorId, String actorEmail, String actorRole,
                       Long subjectId, String subjectEmail) {
        // Capture actor synchronously: the security context is thread-bound.
        String userId = actorId != null ? String.valueOf(actorId) : null;
        String email = actorEmail;
        String role = actorRole;

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated()) {
            if (auth.getPrincipal() != null && !"anonymousUser".equals(auth.getPrincipal())) {
                userId = String.valueOf(auth.getPrincipal());
            }
            if (auth.getDetails() instanceof String detailsEmail && !detailsEmail.isBlank()) {
                email = detailsEmail;
            }
            if (auth.getAuthorities() != null && !auth.getAuthorities().isEmpty()) {
                role = auth.getAuthorities().iterator().next().getAuthority();
            }
        }

        ActivityEventRequest body = new ActivityEventRequest(action, ENTITY_TYPE_DELIVERY, entityId, details,
                subjectId, subjectEmail);
        String fUserId = userId, fEmail = email, fRole = role;
        try {
            executor.execute(() -> send(body, fUserId, fEmail, fRole));
        } catch (Exception ex) {
            log.warn("Failed to dispatch activity {} for {}: {}", action, entityId, ex.getMessage());
        }
    }

    private void send(ActivityEventRequest body, String userId, String email, String role) {
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            if (userId != null) headers.set("X-User-Id", userId);
            if (email != null) headers.set("X-User-Email", email);
            if (role != null) headers.set("X-User-Role", role);
            restTemplate.postForEntity(baseUrl + "/auth/activity/internal",
                    new HttpEntity<>(body, headers), String.class);
        } catch (Exception ex) {
            log.warn("Activity recording failed (action={}, entityId={}): {}",
                    body.getAction(), body.getEntityId(), ex.getMessage());
        }
    }
}
