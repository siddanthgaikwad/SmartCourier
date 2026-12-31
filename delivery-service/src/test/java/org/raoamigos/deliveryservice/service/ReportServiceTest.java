package org.raoamigos.deliveryservice.service;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.raoamigos.deliveryservice.dto.ReportSummaryDTO;
import org.raoamigos.deliveryservice.entity.CustomerFeedback;
import org.raoamigos.deliveryservice.entity.Delivery;
import org.raoamigos.deliveryservice.entity.DeliveryStatus;
import org.raoamigos.deliveryservice.entity.FeedbackStatus;
import org.raoamigos.deliveryservice.entity.FeedbackType;
import org.raoamigos.deliveryservice.entity.Invoice;
import org.raoamigos.deliveryservice.entity.PaymentStatus;
import org.raoamigos.deliveryservice.repository.CustomerFeedbackRepository;
import org.raoamigos.deliveryservice.repository.DeliveryRepository;
import org.raoamigos.deliveryservice.repository.InvoiceRepository;

import java.time.Instant;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ReportServiceTest {

    @Mock private DeliveryRepository deliveryRepository;
    @Mock private InvoiceRepository invoiceRepository;
    @Mock private CustomerFeedbackRepository feedbackRepository;

    @InjectMocks
    private ReportService reportService;

    private Delivery delivery(String email, String sender, DeliveryStatus status, String createdAt) {
        return Delivery.builder()
                .customerEmail(email)
                .senderName(sender)
                .status(status)
                .createdAt(Instant.parse(createdAt))
                .build();
    }

    private Invoice invoice(Delivery delivery, double amount, PaymentStatus status) {
        return Invoice.builder()
                .delivery(delivery)
                .amount(amount)
                .paymentStatus(status)
                .build();
    }

    @Test
    @DisplayName("summary aggregates income, statuses, customers and feedback")
    void summary_AggregatesEverything() {
        Delivery priyaOld = delivery("priya.nair@smartcourier.in", "Priya N.",
                DeliveryStatus.IN_TRANSIT, "2026-12-01T10:00:00Z");
        Delivery priyaNew = delivery("priya.nair@smartcourier.in", "Priya Nair",
                DeliveryStatus.DELIVERED, "2026-12-20T10:00:00Z");
        Delivery aarav = delivery("aarav.sharma@smartcourier.in", "Aarav Sharma",
                DeliveryStatus.DELIVERED, "2026-12-15T10:00:00Z");
        Delivery sneha = delivery("sneha.reddy@smartcourier.in", "Sneha Reddy",
                DeliveryStatus.BOOKED, "2026-12-29T10:00:00Z");
        when(deliveryRepository.findAll()).thenReturn(List.of(priyaOld, priyaNew, aarav, sneha));
        when(invoiceRepository.findAll()).thenReturn(List.of(
                invoice(priyaNew, 149, PaymentStatus.PAID),
                invoice(priyaOld, 51, PaymentStatus.PAID),
                invoice(aarav, 224, PaymentStatus.PAID),
                invoice(sneha, 299, PaymentStatus.UNPAID),
                invoice(priyaOld, 100, PaymentStatus.PENDING)));
        when(feedbackRepository.findAll()).thenReturn(List.of(
                CustomerFeedback.builder().type(FeedbackType.FEEDBACK).rating(5)
                        .status(FeedbackStatus.RESOLVED).build(),
                CustomerFeedback.builder().type(FeedbackType.ISSUE).rating(3)
                        .status(FeedbackStatus.OPEN).build(),
                CustomerFeedback.builder().type(FeedbackType.ISSUE)
                        .status(FeedbackStatus.OPEN).build(),
                CustomerFeedback.builder().type(FeedbackType.FEEDBACK).rating(4)
                        .status(FeedbackStatus.OPEN).build()));

        ReportSummaryDTO summary = reportService.summary();

        assertEquals(424.0, summary.getTotalIncome());
        assertEquals(399.0, summary.getPendingIncome());
        assertEquals(4, summary.getTotalDeliveries());
        assertEquals(2, summary.getDeliveredCount());
        assertEquals(2L, summary.getByStatus().get("DELIVERED"));
        assertEquals(1L, summary.getByStatus().get("IN_TRANSIT"));
        assertEquals(1L, summary.getByStatus().get("BOOKED"));
        assertEquals(0L, summary.getByStatus().get("RETURNED"));
        assertEquals(DeliveryStatus.values().length, summary.getByStatus().size());

        assertEquals(3, summary.getCustomers().size());
        // Highest spend first; Priya's name comes from her latest delivery.
        assertEquals("aarav.sharma@smartcourier.in", summary.getCustomers().get(0).getCustomerEmail());
        assertEquals(224.0, summary.getCustomers().get(0).getTotalSpent());
        assertEquals("Priya Nair", summary.getCustomers().get(1).getCustomerName());
        assertEquals(2, summary.getCustomers().get(1).getDeliveries());
        assertEquals(200.0, summary.getCustomers().get(1).getTotalSpent());
        assertEquals(0.0, summary.getCustomers().get(2).getTotalSpent());

        assertEquals(4, summary.getTotalFeedback());
        assertEquals(3, summary.getOpenFeedback());
        assertEquals(2, summary.getOpenIssues());
        assertEquals(4.0, summary.getAverageRating());
    }

    @Test
    @DisplayName("summary on empty tables is all zeros, not an error")
    void summary_Empty_ReturnsZeros() {
        when(deliveryRepository.findAll()).thenReturn(List.of());
        when(invoiceRepository.findAll()).thenReturn(List.of());
        when(feedbackRepository.findAll()).thenReturn(List.of());

        ReportSummaryDTO summary = reportService.summary();

        assertEquals(0.0, summary.getTotalIncome());
        assertEquals(0.0, summary.getPendingIncome());
        assertEquals(0, summary.getTotalDeliveries());
        assertEquals(0, summary.getDeliveredCount());
        assertTrue(summary.getCustomers().isEmpty());
        assertEquals(0, summary.getTotalFeedback());
        assertEquals(0, summary.getOpenIssues());
        assertEquals(0.0, summary.getAverageRating());
        assertEquals(DeliveryStatus.values().length, summary.getByStatus().size());
    }
}
