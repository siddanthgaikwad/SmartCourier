package org.raoamigos.authservice.service;

import org.raoamigos.authservice.dto.LoginRequestDTO;
import org.raoamigos.authservice.dto.RegisterRequestDTO;
import org.raoamigos.authservice.entity.User;

public interface AuthService {

    String register(RegisterRequestDTO registerRequestDTO);
    String login(LoginRequestDTO loginRequestDTO);
    /**
     * Creates an admin (default) or delivery-agent account; the requested role
     * comes from RegisterRequestDTO.role and must be ROLE_ADMIN or
     * ROLE_DELIVERY_AGENT. Super Admin creates Admins; Admin creates Delivery Agents
     * (Super Admin has oversight/view only for agents). Actor fields identify
     * the caller for the activity log.
     */
    String registerAdmin(RegisterRequestDTO registerRequestDTO, Long actorId, String actorEmail, String actorRole);

    default String registerAdmin(RegisterRequestDTO registerRequestDTO) {
        return registerAdmin(registerRequestDTO, null, null, null);
    }
    
    String verifyOtp(String email, String otp);
    
    String resendOtp(String email);

    User getUserProfile(String email);

    // Password Management
    String forgotPassword(String email);
    String resetPassword(String email, String otp, String newPassword);
    String changePassword(Long userId, String oldPassword, String newPassword);
}
