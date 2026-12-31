package org.raoamigos.deliveryservice.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.raoamigos.deliveryservice.dto.ApiResponse;
import org.raoamigos.deliveryservice.dto.FeedbackRequestDTO;
import org.raoamigos.deliveryservice.dto.FeedbackResponseDTO;
import org.raoamigos.deliveryservice.service.FeedbackService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * Support feedback / issues. Customers and delivery agents submit and see
 * their own submissions; Admin runs the support queue (list + resolve);
 * Super Admin (CEO) is view-only, matching the rest of the system.
 * Identity comes from the gateway headers parsed by HeaderAuthenticationFilter
 * (X-User-Id = principal, X-User-Role = ROLE_* authority, X-User-Email =
 * authentication details).
 */
@RestController
@RequestMapping("/feedback")
@RequiredArgsConstructor
public class FeedbackController {

    private final FeedbackService feedbackService;

    @PostMapping
    @PreAuthorize("hasAnyRole('CUSTOMER', 'DELIVERY_AGENT')")
    public ResponseEntity<ApiResponse<FeedbackResponseDTO>> submitFeedback(
            @Valid @RequestBody FeedbackRequestDTO request,
            @RequestHeader("X-User-Id") Long customerId,
            @RequestHeader("X-User-Email") String customerEmail,
            @RequestHeader(value = "X-User-Role", required = false) String roleHeader) {
        FeedbackResponseDTO created = feedbackService.submit(
                request, customerId, customerEmail, resolveRole(roleHeader));
        return ResponseEntity.ok(ApiResponse.success("Feedback submitted successfully", created));
    }

    @GetMapping("/my")
    @PreAuthorize("hasAnyRole('CUSTOMER', 'DELIVERY_AGENT')")
    public ResponseEntity<ApiResponse<List<FeedbackResponseDTO>>> getMyFeedback(
            @RequestHeader("X-User-Id") Long customerId) {
        return ResponseEntity.ok(ApiResponse.success(
                "Your feedback fetched successfully", feedbackService.myFeedback(customerId)));
    }

    @GetMapping("/admin")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<List<FeedbackResponseDTO>>> getAllFeedback() {
        return ResponseEntity.ok(ApiResponse.success(
                "All feedback fetched successfully", feedbackService.allFeedback()));
    }

    @PutMapping("/admin/{id}/resolve")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<FeedbackResponseDTO>> resolveFeedback(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(
                "Feedback resolved successfully", feedbackService.resolve(id)));
    }

    /** Role from the security context (set from X-User-Role), header as fallback. */
    private String resolveRole(String roleHeader) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getAuthorities() != null && !auth.getAuthorities().isEmpty()) {
            return auth.getAuthorities().iterator().next().getAuthority();
        }
        return roleHeader;
    }
}
