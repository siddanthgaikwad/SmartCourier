package org.raoamigos.deliveryservice.service;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.raoamigos.deliveryservice.dto.FeedbackRequestDTO;
import org.raoamigos.deliveryservice.dto.FeedbackResponseDTO;
import org.raoamigos.deliveryservice.entity.CustomerFeedback;
import org.raoamigos.deliveryservice.entity.Delivery;
import org.raoamigos.deliveryservice.entity.FeedbackStatus;
import org.raoamigos.deliveryservice.entity.FeedbackType;
import org.raoamigos.deliveryservice.repository.CustomerFeedbackRepository;
import org.raoamigos.deliveryservice.repository.DeliveryRepository;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class FeedbackServiceTest {

    @Mock private CustomerFeedbackRepository feedbackRepository;
    @Mock private DeliveryRepository deliveryRepository;

    @InjectMocks
    private FeedbackService feedbackService;

    private FeedbackRequestDTO request() {
        FeedbackRequestDTO dto = new FeedbackRequestDTO();
        dto.setType(FeedbackType.FEEDBACK);
        dto.setRating(5);
        dto.setSubject("  Smooth pickup  ");
        dto.setMessage("  Agent arrived on time and tracking worked.  ");
        dto.setTrackingNumber(" SC202600100 ");
        return dto;
    }

    @Test
    @DisplayName("submit stores OPEN feedback with header identity and latest sender name")
    void submit_Customer_UsesHeaderIdentityAndSenderName() {
        when(deliveryRepository.findByCustomerId(100L)).thenReturn(List.of(
                Delivery.builder().customerId(100L).senderName("Priya N.")
                        .createdAt(Instant.parse("2026-12-01T10:00:00Z")).build(),
                Delivery.builder().customerId(100L).senderName("Priya Nair")
                        .createdAt(Instant.parse("2026-12-20T10:00:00Z")).build()));
        when(feedbackRepository.save(any(CustomerFeedback.class))).thenAnswer(invocation -> {
            CustomerFeedback saved = invocation.getArgument(0);
            saved.setId(7L);
            saved.setCreatedAt(Instant.parse("2026-12-31T10:00:00Z"));
            return saved;
        });

        FeedbackResponseDTO created = feedbackService.submit(
                request(), 100L, "priya.nair@smartcourier.in", "CUSTOMER");

        ArgumentCaptor<CustomerFeedback> captor = ArgumentCaptor.forClass(CustomerFeedback.class);
        verify(feedbackRepository).save(captor.capture());
        CustomerFeedback saved = captor.getValue();
        assertEquals(100L, saved.getCustomerId());
        assertEquals("Priya Nair", saved.getCustomerName());
        assertEquals("priya.nair@smartcourier.in", saved.getCustomerEmail());
        assertEquals("ROLE_CUSTOMER", saved.getSubmitterRole());
        assertEquals(FeedbackStatus.OPEN, saved.getStatus());
        assertEquals("Smooth pickup", saved.getSubject());
        assertEquals("SC202600100", saved.getTrackingNumber());
        assertNull(saved.getResolvedAt());
        assertEquals(7L, created.getId());
        assertEquals(FeedbackType.FEEDBACK, created.getType());
    }

    @Test
    @DisplayName("submit as delivery agent normalizes role and derives name from email")
    void submit_Agent_NormalizesRoleAndDerivesName() {
        when(feedbackRepository.save(any(CustomerFeedback.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));
        FeedbackRequestDTO dto = request();
        dto.setType(FeedbackType.ISSUE);
        dto.setRating(null);
        dto.setTrackingNumber("   ");

        FeedbackResponseDTO created = feedbackService.submit(
                dto, 55L, "rahul.verma@smartcourier.in", "DELIVERY_AGENT");

        assertEquals("ROLE_DELIVERY_AGENT", created.getSubmitterRole());
        assertEquals("Rahul Verma", created.getCustomerName());
        assertNull(created.getRating());
        assertNull(created.getTrackingNumber());
        verify(deliveryRepository, never()).findByCustomerId(any());
    }

    @Test
    @DisplayName("resolve marks OPEN feedback RESOLVED with resolvedAt; twice is a no-op")
    void resolve_OpenThenResolved() {
        CustomerFeedback open = CustomerFeedback.builder()
                .id(3L).status(FeedbackStatus.OPEN).subject("Slot changed").build();
        when(feedbackRepository.findById(3L)).thenReturn(Optional.of(open));
        when(feedbackRepository.save(any(CustomerFeedback.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        FeedbackResponseDTO resolved = feedbackService.resolve(3L);

        assertEquals(FeedbackStatus.RESOLVED, resolved.getStatus());
        assertNotNull(resolved.getResolvedAt());

        Instant firstResolvedAt = resolved.getResolvedAt();
        FeedbackResponseDTO again = feedbackService.resolve(3L);
        assertEquals(firstResolvedAt, again.getResolvedAt());
        verify(feedbackRepository).save(any(CustomerFeedback.class));
    }

    @Test
    @DisplayName("resolve of unknown id throws 404")
    void resolve_Missing_Throws404() {
        when(feedbackRepository.findById(99L)).thenReturn(Optional.empty());

        ResponseStatusException ex = assertThrows(ResponseStatusException.class,
                () -> feedbackService.resolve(99L));
        assertEquals(HttpStatus.NOT_FOUND, ex.getStatusCode());
    }

    @Test
    @DisplayName("my/all lists pass through newest-first repository order")
    void lists_PassThroughOrder() {
        CustomerFeedback newer = CustomerFeedback.builder().id(2L).subject("Newer").build();
        CustomerFeedback older = CustomerFeedback.builder().id(1L).subject("Older").build();
        when(feedbackRepository.findByCustomerIdOrderByCreatedAtDesc(100L))
                .thenReturn(List.of(newer, older));
        when(feedbackRepository.findAllByOrderByCreatedAtDesc())
                .thenReturn(List.of(newer, older));

        assertEquals(List.of(2L, 1L),
                feedbackService.myFeedback(100L).stream().map(FeedbackResponseDTO::getId).toList());
        assertEquals(List.of(2L, 1L),
                feedbackService.allFeedback().stream().map(FeedbackResponseDTO::getId).toList());
    }
}
