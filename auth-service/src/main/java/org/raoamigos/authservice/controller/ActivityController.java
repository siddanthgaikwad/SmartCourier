package org.raoamigos.authservice.controller;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.raoamigos.authservice.dto.ActivityLogDTO;
import org.raoamigos.authservice.dto.ActivityRecordRequestDTO;
import org.raoamigos.authservice.dto.ApiResponse;
import org.raoamigos.authservice.service.ActivityLogService;
import org.raoamigos.authservice.util.JwtUtil;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Activity log endpoints. Like the rest of auth-service, identity comes from
 * the gateway-injected X-User-Id / X-User-Email / X-User-Role headers
 * (with a Bearer-JWT fallback, same as ProfileController); SecurityConfig
 * permitAll()s these paths and the checks below enforce access.
 *
 *   GET  /auth/admin/activity   ROLE_SUPER_ADMIN / ROLE_ADMIN only.
 *        Optional filters: actor (numeric id or email), actorId, actorEmail,
 *        action; limit (default 100, max 500). Latest first.
 *   GET  /auth/my-activity      Any authenticated user. Customers receive only
 *        privacy-safe updates for their own shipments (no login activity,
 *        employee/user ids or actor details); agent/admin receive their own
 *        internal activity. Optional limit (default 100, max 500).
 *   POST /auth/activity/internal  For other services (e.g. delivery-service)
 *        to record an action for the user in the X-User-* headers.
 *        Body: {"action":"SHIPMENT_CREATED","entityType":"SHIPMENT",
 *               "entityId":"42","details":"..."}
 */
@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
public class ActivityController {

    private final ActivityLogService activityLogService;
    private final JwtUtil jwtUtil;

    @GetMapping("/admin/activity")
    public ResponseEntity<ApiResponse<List<ActivityLogDTO>>> getAdminActivity(
            HttpServletRequest request,
            @RequestParam(required = false) String actor,
            @RequestParam(required = false) Long actorId,
            @RequestParam(required = false) String actorEmail,
            @RequestParam(required = false) String action,
            @RequestParam(defaultValue = "100") int limit) {
        String role = getRole(request);
        if (!"ROLE_SUPER_ADMIN".equals(role) && !"ROLE_ADMIN".equals(role)) {
            return ResponseEntity.status(403)
                    .body(ApiResponse.error("Access denied. Admin privileges required."));
        }
        // `actor` is a convenience filter: numeric = actor id, otherwise email.
        if (actor != null && !actor.isBlank()) {
            try {
                if (actorId == null) actorId = Long.parseLong(actor.trim());
            } catch (NumberFormatException e) {
                if (actorEmail == null) actorEmail = actor.trim();
            }
        }
        List<ActivityLogDTO> activity = activityLogService.getActivity(actorId, actorEmail, action, limit);
        return ResponseEntity.ok(ApiResponse.success("Activity fetched successfully", activity));
    }

    @GetMapping("/my-activity")
    public ResponseEntity<ApiResponse<?>> getMyActivity(
            HttpServletRequest request,
            @RequestParam(defaultValue = "100") int limit) {
        Long userId = getUserId(request);
        if (userId == null) {
            return ResponseEntity.status(401).body(ApiResponse.error("Authentication required."));
        }
        if ("ROLE_CUSTOMER".equals(getRole(request))) {
            return ResponseEntity.ok(ApiResponse.success("Activity fetched successfully",
                    activityLogService.getCustomerActivity(userId, limit)));
        }
        List<ActivityLogDTO> activity = activityLogService.getMyActivity(userId, limit);
        return ResponseEntity.ok(ApiResponse.success("Activity fetched successfully", activity));
    }

    @PostMapping("/activity/internal")
    public ResponseEntity<ApiResponse<ActivityLogDTO>> recordInternalActivity(
            HttpServletRequest request,
            @Valid @RequestBody ActivityRecordRequestDTO dto) {
        Long userId = getUserId(request);
        String role = getRole(request);
        if (userId == null || role == null) {
            return ResponseEntity.status(401).body(ApiResponse.error(
                    "Authentication required. X-User-Id and X-User-Role headers must be present."));
        }
        ActivityLogDTO saved = activityLogService.record(
                userId, getEmail(request), role,
                dto.getAction(), dto.getEntityType(), dto.getEntityId(), dto.getDetails(),
                dto.getSubjectId(), dto.getSubjectEmail());
        if (saved == null) {
            return ResponseEntity.status(500).body(ApiResponse.error("Failed to record activity."));
        }
        return ResponseEntity.ok(ApiResponse.success("Activity recorded successfully", saved));
    }

    // ---- Header helpers (gateway headers, Bearer JWT fallback) ----

    private Long getUserId(HttpServletRequest request) {
        String userIdStr = request.getHeader("X-User-Id");
        if (userIdStr != null && !userIdStr.isBlank() && !"null".equals(userIdStr)) {
            try {
                return Long.parseLong(userIdStr.trim());
            } catch (NumberFormatException e) {
                return null;
            }
        }
        String token = bearerToken(request);
        if (token != null) {
            try {
                return jwtUtil.extractUserId(token);
            } catch (Exception e) {
                return null;
            }
        }
        return null;
    }

    private String getRole(HttpServletRequest request) {
        String role = request.getHeader("X-User-Role");
        if (role != null && !role.isBlank() && !"null".equals(role)) {
            String normalized = role.trim().toUpperCase();
            return normalized.startsWith("ROLE_") ? normalized : "ROLE_" + normalized;
        }
        String token = bearerToken(request);
        if (token != null) {
            try {
                return jwtUtil.extractRole(token);
            } catch (Exception e) {
                return null;
            }
        }
        return null;
    }

    private String getEmail(HttpServletRequest request) {
        String email = request.getHeader("X-User-Email");
        if (email != null && !email.isBlank() && !"null".equals(email)) {
            return email.trim();
        }
        String token = bearerToken(request);
        if (token != null) {
            try {
                return jwtUtil.extractEmail(token);
            } catch (Exception e) {
                return null;
            }
        }
        return null;
    }

    private String bearerToken(HttpServletRequest request) {
        String authHeader = request.getHeader(HttpHeaders.AUTHORIZATION);
        return (authHeader != null && authHeader.startsWith("Bearer "))
                ? authHeader.substring(7) : null;
    }
}
