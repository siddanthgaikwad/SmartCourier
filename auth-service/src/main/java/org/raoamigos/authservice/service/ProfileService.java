package org.raoamigos.authservice.service;

import org.raoamigos.authservice.dto.ProfileDTO;
import org.raoamigos.authservice.dto.ProfileUpdateDTO;
import org.raoamigos.authservice.dto.UserResponseDTO;
import org.raoamigos.authservice.entity.Role;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface ProfileService {

    ProfileDTO getProfile(Long userId);

    ProfileDTO updateProfile(Long userId, ProfileUpdateDTO dto);

    ProfileDTO uploadProfileImage(Long userId, MultipartFile file);

    ProfileDTO deleteProfileImage(Long userId);

    List<UserResponseDTO> getAllUsers();

    List<UserResponseDTO> getUsersByRole(Role role);

    UserResponseDTO getUserById(Long userId);

    // Actor-aware variants (actor = Super Admin making the call, for the
    // activity log; may be null). The no-actor defaults delegate to them.
    UserResponseDTO updateUserRole(Long targetUserId, String newRole,
                                   Long actorId, String actorEmail, String actorRole);

    void deleteUser(Long userId, Long actorId, String actorEmail, String actorRole);

    UserResponseDTO toggleUserActive(Long userId, boolean active,
                                     Long actorId, String actorEmail, String actorRole);

    default UserResponseDTO updateUserRole(Long targetUserId, String newRole) {
        return updateUserRole(targetUserId, newRole, null, null, null);
    }

    default void deleteUser(Long userId) {
        deleteUser(userId, null, null, null);
    }

    default UserResponseDTO toggleUserActive(Long userId, boolean active) {
        return toggleUserActive(userId, active, null, null, null);
    }
}
