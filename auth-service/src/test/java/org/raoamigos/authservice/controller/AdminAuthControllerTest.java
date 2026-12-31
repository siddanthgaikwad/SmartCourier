package org.raoamigos.authservice.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.raoamigos.authservice.dto.RegisterRequestDTO;
import org.raoamigos.authservice.entity.Role;
import org.raoamigos.authservice.repository.UserRepository;
import org.raoamigos.authservice.service.AuthService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * Role split: Super Admin creates Admins; Admin creates Delivery Agents.
 * Super Admin keeps oversight/view of agents but cannot create them.
 */
@WebMvcTest(AdminAuthController.class)
@Import(org.raoamigos.authservice.config.SecurityConfig.class)
class AdminAuthControllerTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;
    @MockBean private AuthService authService;
    @MockBean private UserRepository userRepository;
    @MockBean private org.raoamigos.authservice.config.CustomUserDetailsService customUserDetailsService;

    private RegisterRequestDTO dto(Role role) {
        RegisterRequestDTO dto = new RegisterRequestDTO();
        dto.setUsername("staffUser");
        dto.setEmail("staff@smartcourier.com");
        dto.setPassword("Secret123!");
        dto.setRole(role);
        return dto;
    }

    @Test
    @DisplayName("Admin creating a delivery agent returns 200")
    void adminCreatesAgent_ShouldReturn200() throws Exception {
        when(authService.registerAdmin(any(), any(), any(), eq("ROLE_ADMIN")))
                .thenReturn("Delivery agent created successfully. A secure password has been auto-generated and emailed to the agent.");
        mockMvc.perform(post("/auth-admin/signup")
                        .header("X-User-Role", "ROLE_ADMIN")
                        .header("X-User-Id", "2")
                        .header("X-User-Email", "admin@smartcourier.com")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(dto(Role.ROLE_DELIVERY_AGENT))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Delivery agent registered successfully"));
    }

    @Test
    @DisplayName("Super Admin creating a delivery agent returns 403")
    void superAdminCreatesAgent_ShouldReturn403() throws Exception {
        mockMvc.perform(post("/auth-admin/signup")
                        .header("X-User-Role", "ROLE_SUPER_ADMIN")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(dto(Role.ROLE_DELIVERY_AGENT))))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.message").value("Only Admins can create delivery agent accounts"));
    }

    @Test
    @DisplayName("Super Admin creating an admin returns 200")
    void superAdminCreatesAdmin_ShouldReturn200() throws Exception {
        when(authService.registerAdmin(any(), any(), any(), eq("ROLE_SUPER_ADMIN")))
                .thenReturn("Admin created successfully. A secure password has been auto-generated and emailed to the administrator.");
        mockMvc.perform(post("/auth-admin/signup")
                        .header("X-User-Role", "ROLE_SUPER_ADMIN")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(dto(Role.ROLE_ADMIN))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Admin registered successfully"));
    }

    @Test
    @DisplayName("Admin creating an admin returns 403")
    void adminCreatesAdmin_ShouldReturn403() throws Exception {
        mockMvc.perform(post("/auth-admin/signup")
                        .header("X-User-Role", "ROLE_ADMIN")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(dto(Role.ROLE_ADMIN))))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.message").value("Only Super Admins can create new admin accounts"));
    }
}
