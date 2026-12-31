package org.raoamigos.deliveryservice.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.raoamigos.deliveryservice.dto.ApiResponse;
import org.raoamigos.deliveryservice.dto.AssignAgentRequestDTO;
import org.raoamigos.deliveryservice.dto.DeliveryRequestDTO;
import org.raoamigos.deliveryservice.dto.InvoiceResponseDTO;
import org.raoamigos.deliveryservice.entity.Delivery;
import org.raoamigos.deliveryservice.entity.DeliveryStatus;
import org.raoamigos.deliveryservice.repository.DeliveryRepository;
import org.raoamigos.deliveryservice.service.DeliveryService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;

import java.time.Instant;
import java.util.List;

@RestController
@RequestMapping("/deliveries")
@RequiredArgsConstructor
public class DeliveryController {

    private final DeliveryService deliveryService;
    private final DeliveryRepository deliveryRepository;

    @PostMapping
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ApiResponse<Delivery>> createDelivery(
            @Valid @RequestBody DeliveryRequestDTO requestDTO,
           @RequestHeader("X-User-Id") Long customerId,
           @RequestHeader("X-User-Email") String customerEmail) {
        Delivery newDelivery = deliveryService.createDelivery(requestDTO, customerId, customerEmail);
        return ResponseEntity.ok(ApiResponse.success("Delivery created successfully", newDelivery));
    }

    @GetMapping("/{trackingNumber}")
    @PreAuthorize("hasAnyRole('CUSTOMER', 'ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<Delivery>> getDelivery(@PathVariable String trackingNumber) {
        Delivery delivery = deliveryService.getDeliveryByTrackingNumber(trackingNumber);
        return ResponseEntity.ok(ApiResponse.success("Delivery fetched successfully", delivery));
    }

    @GetMapping("/{trackingNumber}/invoice")
    @PreAuthorize("hasAnyRole('CUSTOMER', 'ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<InvoiceResponseDTO>> getInvoice(@PathVariable String trackingNumber) {
        InvoiceResponseDTO invoice = deliveryService.getInvoiceByTrackingNumber(trackingNumber);
        return ResponseEntity.ok(ApiResponse.success("Invoice fetched successfully", invoice));
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ApiResponse<List<Delivery>>> getMyDeliveries(@RequestHeader("X-User-Id") Long customerId) {
        List<Delivery> deliveries = deliveryService.getMyDeliveries(customerId);
        return ResponseEntity.ok(ApiResponse.success("User deliveries fetched successfully", deliveries));
    }

    @PutMapping("/{trackingNumber}/status")
    @PreAuthorize("hasAnyRole('ADMIN', 'DELIVERY_AGENT')")
    public ResponseEntity<ApiResponse<Delivery>> updateStatus(
            @PathVariable String trackingNumber,
            @RequestParam("status") DeliveryStatus newStatus,
            @RequestParam(value = "proofImagePath", required = false) String proofImagePath,
            @RequestParam(value = "deliveryNote", required = false) String deliveryNote,
            @RequestHeader(value = "X-User-Id", required = false) Long userId) {
        assertAgentOwnsDelivery(trackingNumber, userId);
        Delivery updateDelivery = deliveryService.updateDeliveryStatus(trackingNumber, newStatus, proofImagePath, deliveryNote);
        return ResponseEntity.ok(ApiResponse.success("Status updated successfully", updateDelivery));
    }

    @GetMapping("/stats/count")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<Long>> getTotalDeliveries() {
        long count = deliveryRepository.count();
        return ResponseEntity.ok(ApiResponse.success("Total deliveries fetched", count));
    }

    @PutMapping("/{trackingNumber}/deliver")
    @PreAuthorize("hasAnyRole('ADMIN', 'DELIVERY_AGENT')")
    public ResponseEntity<ApiResponse<Delivery>> markDelivered(
            @PathVariable String trackingNumber,
            @RequestParam(value = "proofImagePath", required = true) String proofImagePath,
            @RequestParam(value = "deliveryNote", required = false) String deliveryNote,
            @RequestHeader(value = "X-User-Id", required = false) Long userId) {
        assertAgentOwnsDelivery(trackingNumber, userId);
        Delivery updatedDelivery = deliveryService.markAsDelivered(trackingNumber, proofImagePath, deliveryNote);
        return ResponseEntity.ok(ApiResponse.success("Package marked as delivered", updatedDelivery));
    }

    @GetMapping("/my/active")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ApiResponse<List<Delivery>>> getMyActiveDeliveries(@RequestHeader("X-User-Id") Long customerId) {
        List<Delivery> activeDeliveries = deliveryService.getMyActiveDeliveries(customerId);
        return ResponseEntity.ok(ApiResponse.success("Active deliveries fetched", activeDeliveries));
    }

    @GetMapping("/my/delivered")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ApiResponse<List<Delivery>>> getMyDeliveredDeliveries(@RequestHeader("X-User-Id") Long customerId) {
        List<Delivery> deliveredDeliveries = deliveryService.getMyDeliveredDeliveries(customerId);
        return ResponseEntity.ok(ApiResponse.success("Delivered deliveries fetched", deliveredDeliveries));
    }

    @GetMapping("/admin/status/{status}")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<List<Delivery>>> getByStatus(@PathVariable DeliveryStatus status) {
        List<Delivery> deliveries = deliveryService.getDeliveriesByStatus(status);
        return ResponseEntity.ok(ApiResponse.success("Deliveries fetched by status", deliveries));
    }

    @GetMapping("/admin/status/{status}/count")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<Long>> countByStatus(@PathVariable DeliveryStatus status) {
        long count = deliveryService.countDeliveriesByStatus(status);
        return ResponseEntity.ok(ApiResponse.success("Count fetched", count));
    }

    @GetMapping("/admin/city/{city}")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<List<Delivery>>> getByCity(@PathVariable String city) {
        List<Delivery> deliveries = deliveryService.getDeliveriesByCity(city);
        return ResponseEntity.ok(ApiResponse.success("Deliveries to " + city + " fetched", deliveries));
    }

    @GetMapping("/admin/report")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<List<Delivery>>> getByDateRange(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) Instant start,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) Instant end) {
        List<Delivery> deliveries = deliveryService.getDeliveriesByDateRange(start, end);
        return ResponseEntity.ok(ApiResponse.success("Deliveries in date range fetched", deliveries));
    }

    @GetMapping("/admin/search")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<List<Delivery>>> searchDeliveries(
            @RequestParam(required = false) DeliveryStatus status,
            @RequestParam(required = false) String city,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) Instant start,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) Instant end) {
        List<Delivery> deliveries = deliveryService.searchDeliveries(status, city, start, end);
        return ResponseEntity.ok(ApiResponse.success("Deliveries searched successfully", deliveries));
    }

    @PutMapping("/{trackingNumber}/assign")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Delivery>> assignAgent(
            @PathVariable String trackingNumber,
            @Valid @RequestBody AssignAgentRequestDTO request) {
        Delivery updated = deliveryService.assignAgent(trackingNumber, request.getAgentId(), request.getAgentName());
        return ResponseEntity.ok(ApiResponse.success("Delivery agent assigned successfully", updated));
    }

    @GetMapping("/agent/my")
    @PreAuthorize("hasRole('DELIVERY_AGENT')")
    public ResponseEntity<ApiResponse<List<Delivery>>> getMyAssignedDeliveries(
            @RequestHeader("X-User-Id") Long agentId) {
        List<Delivery> deliveries = deliveryService.getDeliveriesForAgent(agentId);
        return ResponseEntity.ok(ApiResponse.success("Assigned deliveries fetched successfully", deliveries));
    }

    /**
     * Admin (daily operations) is unrestricted; Super Admin (CEO) has
     * view-only oversight and cannot change status. A delivery agent may only act on
     * deliveries assigned to their own user id (from the X-User-Id header,
     * which HeaderAuthenticationFilter also exposes as the principal).
     */
    private void assertAgentOwnsDelivery(String trackingNumber, Long userIdHeader) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        boolean isAdmin = auth != null && auth.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        if (isAdmin) {
            return;
        }
        boolean isAgent = auth != null && auth.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_DELIVERY_AGENT"));
        if (!isAgent) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied");
        }
        Long agentId = userIdHeader;
        if (agentId == null && auth.getPrincipal() != null) {
            try {
                agentId = Long.valueOf(String.valueOf(auth.getPrincipal()));
            } catch (NumberFormatException ignored) {
                // fall through to forbidden below
            }
        }
        Delivery delivery = deliveryService.getDeliveryByTrackingNumber(trackingNumber);
        if (agentId == null || delivery.getAssignedAgentId() == null
                || !delivery.getAssignedAgentId().equals(agentId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "Delivery " + trackingNumber + " is not assigned to you");
        }
    }
}
