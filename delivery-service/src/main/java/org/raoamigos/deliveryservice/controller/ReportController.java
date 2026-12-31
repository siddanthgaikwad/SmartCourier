package org.raoamigos.deliveryservice.controller;

import lombok.RequiredArgsConstructor;
import org.raoamigos.deliveryservice.dto.ApiResponse;
import org.raoamigos.deliveryservice.dto.ReportSummaryDTO;
import org.raoamigos.deliveryservice.service.ReportService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Reports summary for Admin (daily operations) and Super Admin (CEO,
 * view-only oversight). Lives under /deliveries so it rides the existing
 * gateway delivery-service route.
 */
@RestController
@RequestMapping("/deliveries/reports")
@RequiredArgsConstructor
public class ReportController {

    private final ReportService reportService;

    @GetMapping("/summary")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<ReportSummaryDTO>> getSummary() {
        return ResponseEntity.ok(ApiResponse.success(
                "Report summary fetched successfully", reportService.summary()));
    }
}
