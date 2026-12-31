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

import java.util.Optional;

/**
 * Ensures the Super Admin account exists and matches SUPER_ADMIN_PASSWORD.
 *
 * The environment variable is authoritative: on every startup, if the
 * account exists but its stored BCrypt hash does not match the configured
 * password (e.g. the password was changed in .env after first seeding),
 * the hash is re-encoded and saved. This avoids the delete-row-and-reseed
 * dance and the "login fails with the correct password" trap where the DB
 * still holds a hash of an older password. The password value itself is
 * never logged. Passwords are used exactly as configured — no trimming or
 * character filtering — so symbols such as '.' and '@' are fine.
 */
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

        if (superAdminPassword == null || superAdminPassword.isBlank()) {
            log.warn("⚠️ SUPER_ADMIN_PASSWORD is not set; skipping Super Admin seeding/sync.");
            return;
        }

        Optional<User> existing = userRepository.findByEmail(superAdminEmail);
        if (existing.isEmpty()) {
            User superAdmin = User.builder()
                    .username("Gaikwad Siddanth")
                    .email(superAdminEmail)
                    .password(passwordEncoder.encode(superAdminPassword))
                    .role(Role.ROLE_SUPER_ADMIN)
                    .active(true)
                    .build();

            userRepository.save(superAdmin);
            log.info("✅ Super Admin seeded successfully: {}", superAdminEmail);
            return;
        }

        User superAdmin = existing.get();
        boolean passwordMatches = superAdmin.getPassword() != null
                && passwordEncoder.matches(superAdminPassword, superAdmin.getPassword());
        boolean needsSync = !passwordMatches
                || superAdmin.getRole() != Role.ROLE_SUPER_ADMIN
                || !superAdmin.isActive();
        if (needsSync) {
            superAdmin.setPassword(passwordEncoder.encode(superAdminPassword));
            superAdmin.setRole(Role.ROLE_SUPER_ADMIN);
            superAdmin.setActive(true);
            userRepository.save(superAdmin);
            log.info("✅ Super Admin synced with SUPER_ADMIN_PASSWORD: {}", superAdminEmail);
        } else {
            log.info("ℹ️ Super Admin already exists and matches SUPER_ADMIN_PASSWORD: {}", superAdminEmail);
        }
    }
}
