package org.raoamigos.authservice.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.raoamigos.authservice.dto.ApiResponse;
import org.raoamigos.authservice.dto.RegisterRequestDTO;
import org.raoamigos.authservice.entity.Role;
import org.raoamigos.authservice.service.AuthService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth-admin")
@RequiredArgsConstructor
public class AdminAuthController {

    private final AuthService authService;
    private final jakarta.servlet.http.HttpServletRequest request;

    /**
     * Staff account creation, split by role: a Super Admin creates Admins
     * (role omitted/"ROLE_ADMIN"), while an Admin creates Delivery Agents
     * ("ROLE_DELIVERY_AGENT"). Super Admin keeps oversight/view access but
     * does not create agents. Any other role is rejected. A generated
     * password is emailed to the new user, as before.
     */
    @PostMapping("/signup")
    public ResponseEntity<ApiResponse<String>> adminSignup(
            @Valid @RequestBody RegisterRequestDTO dto) {

        String role = request.getHeader("X-User-Role");
        boolean creatingAgent = dto.getRole() == Role.ROLE_DELIVERY_AGENT;
        if (creatingAgent && !"ROLE_ADMIN".equals(role)) {
            return ResponseEntity.status(403).body(ApiResponse.error("Only Admins can create delivery agent accounts"));
        }
        if (!creatingAgent && !"ROLE_SUPER_ADMIN".equals(role)) {
            return ResponseEntity.status(403).body(ApiResponse.error("Only Super Admins can create new admin accounts"));
        }

        Long actorId = parseLongOrNull(request.getHeader("X-User-Id"));
        String actorEmail = request.getHeader("X-User-Email");
        String message = authService.registerAdmin(dto, actorId, actorEmail, role);
        String successMessage = dto.getRole() == Role.ROLE_DELIVERY_AGENT
                ? "Delivery agent registered successfully"
                : "Admin registered successfully";
        return ResponseEntity.ok(ApiResponse.success(successMessage, message));
    }

    private Long parseLongOrNull(String value) {
        try {
            return (value == null || value.isBlank()) ? null : Long.parseLong(value.trim());
        } catch (NumberFormatException e) {
            return null;
        }
    }
}
