package org.raoamigos.authservice.config;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.raoamigos.authservice.entity.Role;
import org.raoamigos.authservice.entity.User;
import org.raoamigos.authservice.repository.UserRepository;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

/**
 * SuperAdminSeeder: env password is authoritative. Symbol passwords
 * (dot / @ / digit) must round-trip through BCrypt unchanged.
 */
@ExtendWith(MockitoExtension.class)
class SuperAdminSeederTest {

    @Mock private UserRepository userRepository;
    private final PasswordEncoder passwordEncoder = new BCryptPasswordEncoder();
    private SuperAdminSeeder seeder;

    // Generic sample only — not a real credential.
    private static final String SAMPLE_PASSWORD = "Sample.pass@1";

    @BeforeEach
    void setUp() {
        seeder = new SuperAdminSeeder(userRepository, passwordEncoder);
        ReflectionTestUtils.setField(seeder, "superAdminPassword", SAMPLE_PASSWORD);
    }

    @Test
    @DisplayName("creates Super Admin when absent, hash matches symbol password")
    void createsWhenAbsent() {
        when(userRepository.findByEmail(anyString())).thenReturn(Optional.empty());

        seeder.run();

        ArgumentCaptor<User> captor = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(captor.capture());
        User saved = captor.getValue();
        assertEquals(Role.ROLE_SUPER_ADMIN, saved.getRole());
        assertTrue(saved.isActive());
        assertTrue(passwordEncoder.matches(SAMPLE_PASSWORD, saved.getPassword()));
    }

    @Test
    @DisplayName("syncs hash when DB holds an older password (changed .env case)")
    void syncsWhenPasswordChanged() {
        User existing = User.builder()
                .username("Gaikwad Siddanth")
                .email("siddgaikwad000@gmail.com")
                .password(passwordEncoder.encode("OldPassword123"))
                .role(Role.ROLE_SUPER_ADMIN)
                .active(true)
                .build();
        when(userRepository.findByEmail(anyString())).thenReturn(Optional.of(existing));

        seeder.run();

        verify(userRepository).save(existing);
        assertTrue(passwordEncoder.matches(SAMPLE_PASSWORD, existing.getPassword()));
        assertFalse(passwordEncoder.matches("OldPassword123", existing.getPassword()));
    }

    @Test
    @DisplayName("no-op when stored hash already matches env password")
    void noOpWhenMatches() {
        User existing = User.builder()
                .username("Gaikwad Siddanth")
                .email("siddgaikwad000@gmail.com")
                .password(passwordEncoder.encode(SAMPLE_PASSWORD))
                .role(Role.ROLE_SUPER_ADMIN)
                .active(true)
                .build();
        when(userRepository.findByEmail(anyString())).thenReturn(Optional.of(existing));

        seeder.run();

        verify(userRepository, never()).save(any());
    }

    @Test
    @DisplayName("skips when env password is blank")
    void skipsWhenBlank() {
        ReflectionTestUtils.setField(seeder, "superAdminPassword", "  ");

        seeder.run();

        verifyNoInteractions(userRepository);
    }
}
