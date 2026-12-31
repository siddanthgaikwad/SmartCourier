package org.raoamigos.deliveryservice.service;

import lombok.RequiredArgsConstructor;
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
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Reports summary for the Admin / Super Admin portals. Computed in Java from
 * the delivery, invoice and feedback tables (local-scale data); income comes
 * from invoice amounts, per-customer spend joins PAID invoices back to the
 * delivery's customerEmail.
 */
@Service
@RequiredArgsConstructor
public class ReportService {

    private final DeliveryRepository deliveryRepository;
    private final InvoiceRepository invoiceRepository;
    private final CustomerFeedbackRepository feedbackRepository;

    public ReportSummaryDTO summary() {
        List<Delivery> deliveries = deliveryRepository.findAll();
        List<Invoice> invoices = invoiceRepository.findAll();
        List<CustomerFeedback> feedback = feedbackRepository.findAll();

        double totalIncome = 0;
        double pendingIncome = 0;
        Map<String, Double> spentByEmail = new LinkedHashMap<>();
        for (Invoice invoice : invoices) {
            double amount = invoice.getAmount() != null ? invoice.getAmount() : 0;
            if (invoice.getPaymentStatus() == PaymentStatus.PAID) {
                totalIncome += amount;
                String email = invoice.getDelivery() != null
                        ? invoice.getDelivery().getCustomerEmail() : null;
                if (email != null && !email.isBlank()) {
                    spentByEmail.merge(email, amount, Double::sum);
                }
            } else if (invoice.getPaymentStatus() == PaymentStatus.UNPAID
                    || invoice.getPaymentStatus() == PaymentStatus.PENDING) {
                pendingIncome += amount;
            }
        }

        Map<String, Long> byStatus = new LinkedHashMap<>();
        for (DeliveryStatus status : DeliveryStatus.values()) {
            byStatus.put(status.name(), 0L);
        }
        for (Delivery delivery : deliveries) {
            if (delivery.getStatus() != null) {
                byStatus.merge(delivery.getStatus().name(), 1L, Long::sum);
            }
        }

        long openIssues = feedback.stream()
                .filter(f -> f.getType() == FeedbackType.ISSUE
                        && f.getStatus() == FeedbackStatus.OPEN)
                .count();
        long openFeedback = feedback.stream()
                .filter(f -> f.getStatus() == FeedbackStatus.OPEN)
                .count();
        double averageRating = feedback.stream()
                .filter(f -> f.getRating() != null)
                .mapToInt(CustomerFeedback::getRating)
                .average()
                .orElse(0.0);

        return ReportSummaryDTO.builder()
                .totalIncome(round2(totalIncome))
                .pendingIncome(round2(pendingIncome))
                .totalDeliveries(deliveries.size())
                .deliveredCount(byStatus.getOrDefault(DeliveryStatus.DELIVERED.name(), 0L))
                .byStatus(byStatus)
                .customers(customerSummaries(deliveries, spentByEmail))
                .totalFeedback(feedback.size())
                .openFeedback(openFeedback)
                .openIssues(openIssues)
                .averageRating(round2(averageRating))
                .build();
    }

    private List<ReportSummaryDTO.CustomerSummary> customerSummaries(
            List<Delivery> deliveries, Map<String, Double> spentByEmail) {
        Map<String, List<Delivery>> byEmail = new LinkedHashMap<>();
        for (Delivery delivery : deliveries) {
            String email = delivery.getCustomerEmail();
            if (email != null && !email.isBlank()) {
                byEmail.computeIfAbsent(email, k -> new ArrayList<>()).add(delivery);
            }
        }

        List<ReportSummaryDTO.CustomerSummary> customers = new ArrayList<>();
        byEmail.forEach((email, customerDeliveries) -> {
            String latestSenderName = customerDeliveries.stream()
                    .filter(d -> d.getSenderName() != null && !d.getSenderName().isBlank())
                    .max(Comparator.comparing(Delivery::getCreatedAt,
                            Comparator.nullsFirst(Comparator.naturalOrder())))
                    .map(Delivery::getSenderName)
                    .orElse(null);
            customers.add(ReportSummaryDTO.CustomerSummary.builder()
                    .customerEmail(email)
                    .customerName(latestSenderName)
                    .deliveries(customerDeliveries.size())
                    .totalSpent(round2(spentByEmail.getOrDefault(email, 0.0)))
                    .build());
        });
        customers.sort(Comparator
                .comparingDouble(ReportSummaryDTO.CustomerSummary::getTotalSpent).reversed()
                .thenComparing(Comparator.comparingLong(
                        ReportSummaryDTO.CustomerSummary::getDeliveries).reversed())
                .thenComparing(ReportSummaryDTO.CustomerSummary::getCustomerEmail));
        return customers;
    }

    private double round2(double value) {
        return Math.round(value * 100.0) / 100.0;
    }
}
