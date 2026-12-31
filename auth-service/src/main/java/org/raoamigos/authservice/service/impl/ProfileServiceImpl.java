package org.raoamigos.authservice.service.impl;

import lombok.extern.slf4j.Slf4j;
import lombok.RequiredArgsConstructor;
import org.raoamigos.authservice.dto.ProfileDTO;
import org.raoamigos.authservice.dto.ProfileUpdateDTO;
import org.raoamigos.authservice.dto.UserResponseDTO;
import org.raoamigos.authservice.entity.Role;
import org.raoamigos.authservice.entity.User;
import org.raoamigos.authservice.repository.UserRepository;
import org.raoamigos.authservice.service.ActivityLogService;
import org.raoamigos.authservice.service.ProfileService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class ProfileServiceImpl implements ProfileService {

    private final UserRepository userRepository;
    private final ActivityLogService activityLogService;

    @Value("${file.profile-upload-dir:profile-uploads/}")
    private String profileUploadDir;

    @Override
    public ProfileDTO getProfile(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));
        return mapToProfileDTO(user);
    }

    @Override
    public ProfileDTO updateProfile(Long userId, ProfileUpdateDTO dto) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));

        if (dto.getUsername() != null && !dto.getUsername().isBlank()) {
            user.setUsername(dto.getUsername().trim());
        }
        if (dto.getPhone() != null) user.setPhone(dto.getPhone().trim());
        if (dto.getStreet() != null) user.setStreet(dto.getStreet().trim());
        if (dto.getCity() != null) user.setCity(dto.getCity().trim());
        if (dto.getState() != null) user.setState(dto.getState().trim());
        if (dto.getZipCode() != null) user.setZipCode(dto.getZipCode().trim());

        User saved = userRepository.saveAndFlush(user);
        log.info("Profile updated for userId={}", userId);
        return mapToProfileDTO(saved);
    }

    @Override
    public ProfileDTO uploadProfileImage(Long userId, MultipartFile file) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));

        try {
            Path uploadPath = Paths.get(profileUploadDir);
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }

            String originalFilename = file.getOriginalFilename();
            String extension = originalFilename != null && originalFilename.contains(".")
                    ? originalFilename.substring(originalFilename.lastIndexOf("."))
                    : ".jpg";
            String fileName = "profile_" + userId + "_" + UUID.randomUUID().toString().substring(0, 8) + extension;

            Path filePath = uploadPath.resolve(fileName);
            Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

            user.setProfileImagePath(fileName);
            User saved = userRepository.save(user);
            log.info("Profile image uploaded for userId={}, fileName={}", userId, fileName);
            return mapToProfileDTO(saved);

        } catch (IOException e) {
            log.error("Failed to upload profile image for userId={}: {}", userId, e.getMessage());
            throw new RuntimeException("Failed to upload profile image: " + e.getMessage());
        }
    }

    @Override
    public ProfileDTO deleteProfileImage(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));

        if (user.getProfileImagePath() != null) {
            try {
                Path filePath = Paths.get(profileUploadDir).resolve(user.getProfileImagePath());
                Files.deleteIfExists(filePath);
                log.info("Profile image file deleted for userId={}", userId);
            } catch (IOException e) {
                log.warn("Failed to delete profile image file for userId={}: {}", userId, e.getMessage());
            }
            user.setProfileImagePath(null);
            user = userRepository.save(user);
            log.info("Profile image path cleared in DB for userId={}", userId);
        }
        return mapToProfileDTO(user);
    }

    @Override
    public List<UserResponseDTO> getAllUsers() {
        return userRepository.findAll().stream()
                .map(this::mapToUserResponseDTO)
                .collect(Collectors.toList());
    }

    @Override
    public List<UserResponseDTO> getUsersByRole(Role role) {
        return userRepository.findByRole(role).stream()
                .map(this::mapToUserResponseDTO)
                .collect(Collectors.toList());
    }

    @Override
    public UserResponseDTO getUserById(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));
        return mapToUserResponseDTO(user);
    }

    @Override
    public UserResponseDTO updateUserRole(Long targetUserId, String newRole,
                                          Long actorId, String actorEmail, String actorRole) {
        User user = userRepository.findById(targetUserId)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + targetUserId));

        Role role;
        try {
            // Accepts ROLE_DELIVERY_AGENT and DELIVERY_AGENT (and the other roles).
            role = Role.fromString(newRole);
        } catch (IllegalArgumentException e) {
            throw new RuntimeException(e.getMessage());
        }
        if (role == null) {
            throw new RuntimeException("newRole is required. Valid roles: ROLE_SUPER_ADMIN, "
                    + "ROLE_ADMIN, ROLE_CUSTOMER, ROLE_DELIVERY_AGENT");
        }
        if ("ROLE_SUPER_ADMIN".equals(actorRole)) {
            throw new RuntimeException("Super Admin (CEO) has view-only oversight and cannot change roles.");
        }
        if ("ROLE_ADMIN".equals(actorRole)
                && (user.getRole() == Role.ROLE_ADMIN || user.getRole() == Role.ROLE_SUPER_ADMIN
                    || role == Role.ROLE_ADMIN || role == Role.ROLE_SUPER_ADMIN)) {
            throw new RuntimeException("Admins can only switch customers and delivery agents; Admin accounts are created by the Super Admin (CEO).");
        }
        Role oldRole = user.getRole();
        user.setRole(role);
        User saved = userRepository.save(user);
        recordActivity(actorId, actorEmail, actorRole, "ROLE_CHANGED", saved.getId(),
                "Changed role of " + saved.getEmail() + " from " + oldRole + " to " + role);
        return mapToUserResponseDTO(saved);
    }

    @Override
    public void deleteUser(Long userId, Long actorId, String actorEmail, String actorRole) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));

        if (user.getRole() == Role.ROLE_SUPER_ADMIN) {
            throw new RuntimeException("Cannot delete a Super Admin account.");
        }
        if ("ROLE_SUPER_ADMIN".equals(actorRole)) {
            throw new RuntimeException("Super Admin (CEO) has view-only oversight and cannot delete accounts.");
        }
        if ("ROLE_ADMIN".equals(actorRole) && user.getRole() == Role.ROLE_ADMIN) {
            throw new RuntimeException("Admins cannot delete Admin accounts.");
        }

        String details = "Deleted " + user.getRole() + " account " + user.getEmail();
        userRepository.delete(user);
        recordActivity(actorId, actorEmail, actorRole, "USER_DELETED", userId, details);
    }

    @Override
    public UserResponseDTO toggleUserActive(Long userId, boolean active,
                                            Long actorId, String actorEmail, String actorRole) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));

        if (user.getRole() == Role.ROLE_SUPER_ADMIN) {
            throw new RuntimeException("Cannot deactivate a Super Admin account.");
        }
        if ("ROLE_SUPER_ADMIN".equals(actorRole)) {
            throw new RuntimeException("Super Admin (CEO) has view-only oversight and cannot activate/deactivate accounts.");
        }
        if ("ROLE_ADMIN".equals(actorRole) && user.getRole() == Role.ROLE_ADMIN) {
            throw new RuntimeException("Admins cannot activate/deactivate Admin accounts.");
        }

        user.setActive(active);
        User saved = userRepository.save(user);
        recordActivity(actorId, actorEmail, actorRole,
                active ? "USER_ACTIVATED" : "USER_DEACTIVATED", saved.getId(),
                (active ? "Activated " : "Deactivated ") + saved.getRole() + " account " + saved.getEmail());
        return mapToUserResponseDTO(saved);
    }

    private void recordActivity(Long actorId, String actorEmail, String actorRole,
                                String action, Long entityId, String details) {
        try {
            if (activityLogService != null) {
                activityLogService.record(actorId, actorEmail, actorRole, action, "USER",
                        entityId != null ? String.valueOf(entityId) : null, details);
            }
        } catch (Exception e) {
            log.warn("Activity recording failed for action={}: {}", action, e.getMessage());
        }
    }

    // ---- Mapping Helpers ----

    private ProfileDTO mapToProfileDTO(User user) {
        return ProfileDTO.builder()
                .id(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .role(user.getRole().name())
                .phone(user.getPhone())
                .street(user.getStreet())
                .city(user.getCity())
                .state(user.getState())
                .zipCode(user.getZipCode())
                .profileImagePath(user.getProfileImagePath())
                .active(user.isActive())
                .build();
    }

    private UserResponseDTO mapToUserResponseDTO(User user) {
        return UserResponseDTO.builder()
                .id(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .role(user.getRole().name())
                .phone(user.getPhone())
                .city(user.getCity())
                .state(user.getState())
                .profileImagePath(user.getProfileImagePath())
                .createdAt(user.getCreatedAt())
                .active(user.isActive())
                .build();
    }
}
