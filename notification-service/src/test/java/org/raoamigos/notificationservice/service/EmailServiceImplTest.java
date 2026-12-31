package org.raoamigos.notificationservice.service;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
// import org.raoamigos.notificationservice.dto.DeliveryBookedEvent;
// import org.raoamigos.notificationservice.dto.DeliveryDeliveredEvent;
import org.raoamigos.notificationservice.dto.AdminCredentialsEvent;
import org.raoamigos.notificationservice.dto.OtpEmailEvent;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.test.util.ReflectionTestUtils;

// import jakarta.mail.internet.MimeMessage;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class EmailServiceImplTest {

    @Mock
    private JavaMailSender mailSender;

    @InjectMocks
    private EmailServiceImpl emailService;

    @BeforeEach
    void setUp() {
        ReflectionTestUtils.setField(emailService, "fromEmail", "no-reply@smartcourier.com");
    }

    @Test
    @DisplayName("Scenario 6: sendDeliveryBookedEmail(null) logs warning and returns without throwing")
    void sendDeliveryBookedEmail_WhenEventIsNull_ShouldReturnSafely() {
        assertDoesNotThrow(() -> emailService.sendDeliveryBookedEmail(null));
        verify(mailSender, never()).createMimeMessage();
    }

    @Test
    @DisplayName("Scenario 7: sendDeliveryDeliveredEmail(null) logs warning and returns without throwing")
    void sendDeliveryDeliveredEmail_WhenEventIsNull_ShouldReturnSafely() {
        assertDoesNotThrow(() -> emailService.sendDeliveryDeliveredEmail(null));
        verify(mailSender, never()).createMimeMessage();
    }

    @Test
    @DisplayName("Dev mode: sendOtpEmail logs OTP and does not attempt SMTP when mail not configured")
    void sendOtpEmail_WhenMailNotConfigured_ShouldNotAttemptSmtp() {
        ReflectionTestUtils.setField(emailService, "fromEmail", "");
        ReflectionTestUtils.setField(emailService, "mailPassword", "");
        ReflectionTestUtils.setField(emailService, "otpDevMode", false);
        assertDoesNotThrow(() -> emailService.sendOtpEmail(new OtpEmailEvent("user@example.com", "123456")));
        verify(mailSender, never()).createMimeMessage();
    }

    @Test
    @DisplayName("Dev mode: sendAdminCredentialsEmail logs credentials and does not attempt SMTP when mail not configured")
    void sendAdminCredentialsEmail_WhenMailNotConfigured_ShouldNotAttemptSmtp() {
        ReflectionTestUtils.setField(emailService, "fromEmail", "");
        ReflectionTestUtils.setField(emailService, "mailPassword", "");
        ReflectionTestUtils.setField(emailService, "otpDevMode", false);
        assertDoesNotThrow(() -> emailService.sendAdminCredentialsEmail(
                new AdminCredentialsEvent("agent@example.com", "agent1", "generated-pass", "ROLE_DELIVERY_AGENT")));
        verify(mailSender, never()).createMimeMessage();
    }

    @Test
    @DisplayName("sendAdminCredentialsEmail(null) logs warning and returns without throwing")
    void sendAdminCredentialsEmail_WhenEventIsNull_ShouldReturnSafely() {
        assertDoesNotThrow(() -> emailService.sendAdminCredentialsEmail(null));
        verify(mailSender, never()).createMimeMessage();
    }

    @Test
    @DisplayName("Scenario 8: sendPasswordResetEmail(null) logs warning and returns without throwing")
    void sendPasswordResetEmail_WhenEventIsNull_ShouldReturnSafely() {
        assertDoesNotThrow(() -> emailService.sendPasswordResetEmail(null));
        verify(mailSender, never()).createMimeMessage();
    }
}
