package org.raoamigos.deliveryservice.service;

import lombok.RequiredArgsConstructor;
import org.raoamigos.deliveryservice.dto.FeedbackRequestDTO;
import org.raoamigos.deliveryservice.dto.FeedbackResponseDTO;
import org.raoamigos.deliveryservice.entity.CustomerFeedback;
import org.raoamigos.deliveryservice.entity.Delivery;
import org.raoamigos.deliveryservice.entity.FeedbackStatus;
import org.raoamigos.deliveryservice.repository.CustomerFeedbackRepository;
import org.raoamigos.deliveryservice.repository.DeliveryRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;

/**
 * Customer / delivery-agent support submissions (feedback + issues).
 * Identity always comes from the gateway headers (X-User-Id / X-User-Email /
 * X-User-Role, parsed by HeaderAuthenticationFilter); the request body only
 * carries the submission itself plus an optional display-name snapshot.
 */
@Service
@RequiredArgsConstructor
public class FeedbackService {

    private final CustomerFeedbackRepository feedbackRepository;
    private final DeliveryRepository deliveryRepository;

    public FeedbackResponseDTO submit(FeedbackRequestDTO request, Long customerId,
                                      String customerEmail, String submitterRole) {
        String role = normalizeRole(submitterRole);
        CustomerFeedback feedback = CustomerFeedback.builder()
                .customerId(customerId)
                .customerName(resolveCustomerName(request, customerId, customerEmail, role))
                .customerEmail(customerEmail != null ? customerEmail.trim() : null)
                .submitterRole(role)
                .type(request.getType())
                .rating(request.getRating())
                .subject(request.getSubject().trim())
                .message(request.getMessage().trim())
                .trackingNumber(blankToNull(request.getTrackingNumber()))
                .status(FeedbackStatus.OPEN)
                .build();
        return FeedbackResponseDTO.from(feedbackRepository.save(feedback));
    }

    public List<FeedbackResponseDTO> myFeedback(Long customerId) {
        return feedbackRepository.findByCustomerIdOrderByCreatedAtDesc(customerId).stream()
                .map(FeedbackResponseDTO::from)
                .toList();
    }

    public List<FeedbackResponseDTO> allFeedback() {
        return feedbackRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(FeedbackResponseDTO::from)
                .toList();
    }

    /** Admin-only (enforced on the controller); resolving twice is a no-op. */
    public FeedbackResponseDTO resolve(Long id) {
        CustomerFeedback feedback = feedbackRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Feedback not found: " + id));
        if (feedback.getStatus() != FeedbackStatus.RESOLVED) {
            feedback.setStatus(FeedbackStatus.RESOLVED);
            feedback.setResolvedAt(Instant.now());
            feedback = feedbackRepository.save(feedback);
        }
        return FeedbackResponseDTO.from(feedback);
    }

    static String normalizeRole(String role) {
        if (role == null || role.isBlank()) {
            return null;
        }
        String normalized = role.trim().toUpperCase(Locale.ROOT);
        return normalized.startsWith("ROLE_") ? normalized : "ROLE_" + normalized;
    }

    /**
     * Display name snapshot: portal-supplied name first, then the sender name
     * on the customer's most recent delivery, then a readable form of the
     * email local part (priya.nair@... -> "Priya Nair").
     */
    private String resolveCustomerName(FeedbackRequestDTO request, Long customerId,
                                       String customerEmail, String role) {
        if (request.getCustomerName() != null && !request.getCustomerName().isBlank()) {
            return request.getCustomerName().trim();
        }
        if ("ROLE_CUSTOMER".equals(role) && customerId != null) {
            String senderName = deliveryRepository.findByCustomerId(customerId).stream()
                    .filter(d -> d.getSenderName() != null && !d.getSenderName().isBlank())
                    .max(Comparator.comparing(Delivery::getCreatedAt,
                            Comparator.nullsFirst(Comparator.naturalOrder())))
                    .map(Delivery::getSenderName)
                    .orElse(null);
            if (senderName != null) {
                return senderName.trim();
            }
        }
        return nameFromEmail(customerEmail);
    }

    private String nameFromEmail(String email) {
        if (email == null || email.isBlank()) {
            return null;
        }
        String local = email.trim().split("@", 2)[0];
        StringBuilder name = new StringBuilder();
        for (String part : local.split("[._-]+")) {
            String cleaned = part.replaceAll("[0-9]+$", "");
            if (cleaned.isEmpty()) {
                continue;
            }
            if (!name.isEmpty()) {
                name.append(' ');
            }
            name.append(Character.toUpperCase(cleaned.charAt(0)));
            if (cleaned.length() > 1) {
                name.append(cleaned.substring(1).toLowerCase(Locale.ROOT));
            }
        }
        return name.isEmpty() ? email.trim() : name.toString();
    }

    private String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
