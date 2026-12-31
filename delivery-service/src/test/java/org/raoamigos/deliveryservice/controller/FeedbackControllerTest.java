package org.raoamigos.deliveryservice.controller;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.raoamigos.deliveryservice.dto.FeedbackRequestDTO;
import org.raoamigos.deliveryservice.dto.FeedbackResponseDTO;
import org.raoamigos.deliveryservice.entity.FeedbackStatus;
import org.raoamigos.deliveryservice.entity.FeedbackType;
import org.raoamigos.deliveryservice.service.FeedbackService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Feedback endpoints: customers/agents submit + see their own, Admin runs
 * the support queue, Super Admin (CEO) is view-only.
 */
@WebMvcTest(FeedbackController.class)
@Import({org.raoamigos.deliveryservice.security.SecurityConfig.class,
        org.raoamigos.deliveryservice.security.HeaderAuthenticationFilter.class})
class FeedbackControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean private FeedbackService feedbackService;

    private FeedbackResponseDTO sample() {
        return FeedbackResponseDTO.builder()
                .id(7L)
                .customerId(100L)
                .customerName("Priya Nair")
                .customerEmail("priya.nair@smartcourier.in")
                .submitterRole("ROLE_CUSTOMER")
                .type(FeedbackType.FEEDBACK)
                .rating(5)
                .subject("Smooth pickup")
                .message("Agent arrived on time.")
                .trackingNumber("SC202600100")
                .status(FeedbackStatus.OPEN)
                .build();
    }

    @Test
    @DisplayName("POST /feedback as CUSTOMER submits with header identity and canonical role")
    void submit_Customer_Returns200() throws Exception {
        when(feedbackService.submit(any(FeedbackRequestDTO.class), eq(100L),
                eq("priya.nair@smartcourier.in"), eq("ROLE_CUSTOMER"))).thenReturn(sample());

        mockMvc.perform(post("/feedback")
                        .header("X-User-Id", "100")
                        .header("X-User-Email", "priya.nair@smartcourier.in")
                        .header("X-User-Role", "CUSTOMER")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"type\":\"FEEDBACK\",\"rating\":5,"
                                + "\"subject\":\"Smooth pickup\","
                                + "\"message\":\"Agent arrived on time.\","
                                + "\"trackingNumber\":\"SC202600100\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.id").value(7))
                .andExpect(jsonPath("$.data.status").value("OPEN"))
                .andExpect(jsonPath("$.data.submitterRole").value("ROLE_CUSTOMER"));
        verify(feedbackService).submit(any(FeedbackRequestDTO.class), eq(100L),
                eq("priya.nair@smartcourier.in"), eq("ROLE_CUSTOMER"));
    }

    @Test
    @DisplayName("POST /feedback as DELIVERY_AGENT is allowed, as ADMIN is 403")
    void submit_AgentAllowed_AdminForbidden() throws Exception {
        when(feedbackService.submit(any(FeedbackRequestDTO.class), eq(55L),
                eq("rahul.verma@smartcourier.in"), eq("ROLE_DELIVERY_AGENT"))).thenReturn(sample());
        String body = "{\"type\":\"ISSUE\",\"subject\":\"Gate was closed\","
                + "\"message\":\"Receiver gate was closed on arrival.\"}";

        mockMvc.perform(post("/feedback")
                        .header("X-User-Id", "55")
                        .header("X-User-Email", "rahul.verma@smartcourier.in")
                        .header("X-User-Role", "DELIVERY_AGENT")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isOk());

        mockMvc.perform(post("/feedback")
                        .header("X-User-Id", "1")
                        .header("X-User-Email", "ananya.rao@smartcourier.in")
                        .header("X-User-Role", "ADMIN")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("POST /feedback validation: rating out of range and short subject are 400")
    void submit_Invalid_Returns400() throws Exception {
        mockMvc.perform(post("/feedback")
                        .header("X-User-Id", "100")
                        .header("X-User-Email", "priya.nair@smartcourier.in")
                        .header("X-User-Role", "CUSTOMER")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"type\":\"FEEDBACK\",\"rating\":6,"
                                + "\"subject\":\"Smooth pickup\","
                                + "\"message\":\"Agent arrived on time.\"}"))
                .andExpect(status().isBadRequest());

        mockMvc.perform(post("/feedback")
                        .header("X-User-Id", "100")
                        .header("X-User-Email", "priya.nair@smartcourier.in")
                        .header("X-User-Role", "CUSTOMER")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"type\":\"FEEDBACK\",\"subject\":\"ab\","
                                + "\"message\":\"Agent arrived on time.\"}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    @DisplayName("GET /feedback/my scopes by X-User-Id")
    void myFeedback_ReturnsOwn() throws Exception {
        when(feedbackService.myFeedback(100L)).thenReturn(List.of(sample()));

        mockMvc.perform(get("/feedback/my")
                        .header("X-User-Id", "100")
                        .header("X-User-Role", "CUSTOMER"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].subject").value("Smooth pickup"));
        verify(feedbackService).myFeedback(100L);
    }

    @Test
    @DisplayName("GET /feedback/admin: ADMIN and SUPER_ADMIN allowed, CUSTOMER 403")
    void adminList_RoleChecks() throws Exception {
        when(feedbackService.allFeedback()).thenReturn(List.of(sample()));

        mockMvc.perform(get("/feedback/admin").header("X-User-Role", "ADMIN"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].customerEmail")
                        .value("priya.nair@smartcourier.in"));
        mockMvc.perform(get("/feedback/admin").header("X-User-Role", "SUPER_ADMIN"))
                .andExpect(status().isOk());
        mockMvc.perform(get("/feedback/admin")
                        .header("X-User-Id", "100")
                        .header("X-User-Role", "CUSTOMER"))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("PUT /feedback/admin/{id}/resolve: ADMIN only, SUPER_ADMIN view-only 403")
    void resolve_AdminOnly() throws Exception {
        FeedbackResponseDTO resolved = sample();
        resolved.setStatus(FeedbackStatus.RESOLVED);
        when(feedbackService.resolve(7L)).thenReturn(resolved);

        mockMvc.perform(put("/feedback/admin/7/resolve").header("X-User-Role", "ADMIN"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("RESOLVED"));

        mockMvc.perform(put("/feedback/admin/7/resolve").header("X-User-Role", "SUPER_ADMIN"))
                .andExpect(status().isForbidden());
        mockMvc.perform(put("/feedback/admin/7/resolve")
                        .header("X-User-Id", "100")
                        .header("X-User-Role", "CUSTOMER"))
                .andExpect(status().isForbidden());
    }
}
