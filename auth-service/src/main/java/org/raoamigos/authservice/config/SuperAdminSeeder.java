package org.raoamigos.authservice.config;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.raoamigos.authservice.entity.Role;
import org.raoamigos.authservice.entity.User;
import org.raoamigos.authservice.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class SuperAdminSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${SUPER_ADMIN_PASSWORD:}")
    private String superAdminPassword;

    @Override
    public void run(String... args) {
        String superAdminEmail = "siddgaikwad000@gmail.com";

        if (userRepository.findByEmail(superAdminEmail).isEmpty()) {
            if (superAdminPassword == null || superAdminPassword.isBlank()) {
                log.warn("⚠️ SUPER_ADMIN_PASSWORD is not set; skipping Super Admin seeding.");
                return;
            }
            User superAdmin = User.builder()
                    .username("Gaikwad Siddanth")
                    .email(superAdminEmail)
                    .password(passwordEncoder.encode(superAdminPassword))
                    .role(Role.ROLE_SUPER_ADMIN)
                    .active(true)
                    .build();

            userRepository.save(superAdmin);
            log.info("✅ Super Admin seeded successfully: {}", superAdminEmail);
        } else {
            log.info("ℹ️ Super Admin already exists: {}", superAdminEmail);
        }
    }
}
