package org.raoamigos.deliveryservice.controller;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.raoamigos.deliveryservice.dto.ReportSummaryDTO;
import org.raoamigos.deliveryservice.service.ReportService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;
import java.util.Map;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(ReportController.class)
@Import({org.raoamigos.deliveryservice.security.SecurityConfig.class,
        org.raoamigos.deliveryservice.security.HeaderAuthenticationFilter.class})
class ReportControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean private ReportService reportService;

    @Test
    @DisplayName("GET /deliveries/reports/summary: ADMIN and SUPER_ADMIN allowed, CUSTOMER 403")
    void summary_RoleChecks() throws Exception {
        when(reportService.summary()).thenReturn(ReportSummaryDTO.builder()
                .totalIncome(424.0)
                .pendingIncome(399.0)
                .totalDeliveries(4)
                .deliveredCount(2)
                .byStatus(Map.of("DELIVERED", 2L, "BOOKED", 1L))
                .customers(List.of(ReportSummaryDTO.CustomerSummary.builder()
                        .customerEmail("priya.nair@smartcourier.in")
                        .customerName("Priya Nair")
                        .deliveries(2)
                        .totalSpent(200.0)
                        .build()))
                .totalFeedback(4)
                .openFeedback(3)
                .openIssues(2)
                .averageRating(4.0)
                .build());

        mockMvc.perform(get("/deliveries/reports/summary").header("X-User-Role", "ADMIN"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalIncome").value(424.0))
                .andExpect(jsonPath("$.data.pendingIncome").value(399.0))
                .andExpect(jsonPath("$.data.totalDeliveries").value(4))
                .andExpect(jsonPath("$.data.deliveredCount").value(2))
                .andExpect(jsonPath("$.data.byStatus.DELIVERED").value(2))
                .andExpect(jsonPath("$.data.customers[0].customerName").value("Priya Nair"))
                .andExpect(jsonPath("$.data.openIssues").value(2))
                .andExpect(jsonPath("$.data.averageRating").value(4.0));

        mockMvc.perform(get("/deliveries/reports/summary").header("X-User-Role", "SUPER_ADMIN"))
                .andExpect(status().isOk());

        mockMvc.perform(get("/deliveries/reports/summary")
                        .header("X-User-Id", "100")
                        .header("X-User-Role", "CUSTOMER"))
                .andExpect(status().isForbidden());
        mockMvc.perform(get("/deliveries/reports/summary")
                        .header("X-User-Id", "55")
                        .header("X-User-Role", "DELIVERY_AGENT"))
                .andExpect(status().isForbidden());
    }
}
