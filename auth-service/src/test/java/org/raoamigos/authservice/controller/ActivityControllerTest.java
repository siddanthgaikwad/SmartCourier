package org.raoamigos.authservice.controller;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.raoamigos.authservice.dto.ActivityLogDTO;
import org.raoamigos.authservice.dto.CustomerActivityDTO;
import org.raoamigos.authservice.service.ActivityLogService;
import org.raoamigos.authservice.util.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * ActivityController @WebMvcTest: header-based access checks for
 * /auth/admin/activity, /auth/my-activity and /auth/activity/internal.
 * Uses the real SecurityConfig (paths are permitAll, checks are in-controller).
 */
@WebMvcTest(ActivityController.class)
@Import(org.raoamigos.authservice.config.SecurityConfig.class)
class ActivityControllerTest {

    @Autowired private MockMvc mockMvc;

    @MockBean private ActivityLogService activityLogService;
    @MockBean private JwtUtil jwtUtil;
    // Required by SecurityConfig -> CustomUserDetailsService
    @MockBean private org.raoamigos.authservice.config.CustomUserDetailsService customUserDetailsService;

    @Test
    @DisplayName("GET /auth/admin/activity returns 403 for ROLE_CUSTOMER / ROLE_DELIVERY_AGENT")
    void adminActivity_WhenNotAdmin_ShouldReturn403() throws Exception {
        mockMvc.perform(get("/auth/admin/activity").header("X-User-Role", "ROLE_CUSTOMER"))
                .andExpect(status().isForbidden());
        mockMvc.perform(get("/auth/admin/activity").header("X-User-Role", "ROLE_DELIVERY_AGENT"))
                .andExpect(status().isForbidden());
        mockMvc.perform(get("/auth/admin/activity"))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("GET /auth/admin/activity allows ROLE_ADMIN and parses numeric actor filter as id")
    void adminActivity_WhenAdmin_ShouldReturn200() throws Exception {
        when(activityLogService.getActivity(eq(7L), isNull(), eq("LOGIN"), eq(100)))
                .thenReturn(List.of(ActivityLogDTO.builder().id(1L).actorId(7L).action("LOGIN").build()));

        mockMvc.perform(get("/auth/admin/activity")
                        .header("X-User-Role", "ROLE_ADMIN")
                        .param("actor", "7")
                        .param("action", "LOGIN"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data[0].action").value("LOGIN"));
    }

    @Test
    @DisplayName("GET /auth/my-activity returns 401 without identity, 200 with X-User-Id")
    void myActivity_ShouldRequireIdentity() throws Exception {
        mockMvc.perform(get("/auth/my-activity"))
                .andExpect(status().isUnauthorized());

        when(activityLogService.getMyActivity(eq(7L), eq(100))).thenReturn(List.of());
        mockMvc.perform(get("/auth/my-activity").header("X-User-Id", "7"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }

    @Test
    @DisplayName("GET /auth/my-activity for ROLE_CUSTOMER returns sanitised shipment updates only")
    void myActivity_WhenCustomer_ShouldReturnCustomerView() throws Exception {
        when(activityLogService.getCustomerActivity(eq(100L), eq(100))).thenReturn(List.of(
                CustomerActivityDTO.builder().id(3L).action("STATUS_CHANGED")
                        .trackingNumber("TRK123").message("Your shipment is in transit.").build()));

        mockMvc.perform(get("/auth/my-activity")
                        .header("X-User-Id", "100")
                        .header("X-User-Role", "ROLE_CUSTOMER"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].trackingNumber").value("TRK123"))
                .andExpect(jsonPath("$.data[0].message").value("Your shipment is in transit."))
                .andExpect(jsonPath("$.data[0].actorId").doesNotExist())
                .andExpect(jsonPath("$.data[0].actorEmail").doesNotExist())
                .andExpect(jsonPath("$.data[0].actorRole").doesNotExist())
                .andExpect(jsonPath("$.data[0].details").doesNotExist());
    }

    @Test
    @DisplayName("POST /auth/activity/internal returns 401 without actor headers")
    void internalActivity_WithoutHeaders_ShouldReturn401() throws Exception {
        mockMvc.perform(post("/auth/activity/internal")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"action\":\"SHIPMENT_CREATED\",\"entityType\":\"SHIPMENT\",\"entityId\":\"42\"}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("POST /auth/activity/internal records activity using header actor, ignoring body actor fields")
    void internalActivity_WithHeaders_ShouldRecord() throws Exception {
        when(activityLogService.record(eq(7L), eq("agent@test.com"), eq("ROLE_DELIVERY_AGENT"),
                eq("DELIVERY_DELIVERED"), eq("SHIPMENT"), eq("42"), eq("Delivered"),
                eq(100L), eq("customer@test.com")))
                .thenReturn(ActivityLogDTO.builder().id(9L).actorId(7L).action("DELIVERY_DELIVERED").build());

        mockMvc.perform(post("/auth/activity/internal")
                        .header("X-User-Id", "7")
                        .header("X-User-Email", "agent@test.com")
                        .header("X-User-Role", "ROLE_DELIVERY_AGENT")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"action\":\"DELIVERY_DELIVERED\",\"entityType\":\"SHIPMENT\","
                                + "\"entityId\":\"42\",\"details\":\"Delivered\","
                                + "\"subjectId\":100,\"subjectEmail\":\"customer@test.com\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.id").value(9));

        verify(activityLogService).record(eq(7L), eq("agent@test.com"), eq("ROLE_DELIVERY_AGENT"),
                eq("DELIVERY_DELIVERED"), eq("SHIPMENT"), eq("42"), eq("Delivered"),
                eq(100L), eq("customer@test.com"));
    }
}
