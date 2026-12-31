package org.raoamigos.deliveryservice.service;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.raoamigos.deliveryservice.dto.ActivityEventRequest;
import org.springframework.http.HttpEntity;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ActivityRecorderTest {

    @Mock private RestTemplate restTemplate;

    // Direct executor so the fire-and-forget send runs synchronously in tests.
    private ActivityRecorder recorder(String baseUrl) {
        return new ActivityRecorder(restTemplate, baseUrl, Runnable::run);
    }

    @AfterEach
    void clearContext() {
        SecurityContextHolder.clearContext();
    }

    @Test
    @DisplayName("record posts action/entity/details with X-User-* headers from security context")
    void record_SendsHeadersAndBody() {
        var auth = new UsernamePasswordAuthenticationToken(
                "55", null, List.of(new SimpleGrantedAuthority("ROLE_DELIVERY_AGENT")));
        auth.setDetails("agent@test.com");
        SecurityContextHolder.getContext().setAuthentication(auth);
        when(restTemplate.postForEntity(anyString(), any(), eq(String.class)))
                .thenReturn(ResponseEntity.ok("ok"));

        recorder("http://auth-service").record("DELIVERED", "TRK123", "Package delivered");

        @SuppressWarnings("unchecked")
        ArgumentCaptor<HttpEntity<ActivityEventRequest>> captor = ArgumentCaptor.forClass(HttpEntity.class);
        verify(restTemplate).postForEntity(
                eq("http://auth-service/auth/activity/internal"), captor.capture(), eq(String.class));
        HttpEntity<ActivityEventRequest> entity = captor.getValue();
        assertEquals("55", entity.getHeaders().getFirst("X-User-Id"));
        assertEquals("agent@test.com", entity.getHeaders().getFirst("X-User-Email"));
        assertEquals("ROLE_DELIVERY_AGENT", entity.getHeaders().getFirst("X-User-Role"));
        assertEquals("DELIVERED", entity.getBody().getAction());
        assertEquals("DELIVERY", entity.getBody().getEntityType());
        assertEquals("TRK123", entity.getBody().getEntityId());
        assertEquals("Package delivered", entity.getBody().getDetails());
    }

    @Test
    @DisplayName("explicit actor fallback is used when there is no security context; trailing slash trimmed")
    void record_FallbackActor() {
        when(restTemplate.postForEntity(anyString(), any(), eq(String.class)))
                .thenReturn(ResponseEntity.ok("ok"));

        recorder("http://auth-service:8081/")
                .record("SHIPMENT_CREATED", "TRK9", "created", 100L, "c@test.com", "ROLE_CUSTOMER");

        @SuppressWarnings("unchecked")
        ArgumentCaptor<HttpEntity<ActivityEventRequest>> captor = ArgumentCaptor.forClass(HttpEntity.class);
        verify(restTemplate).postForEntity(
                eq("http://auth-service:8081/auth/activity/internal"), captor.capture(), eq(String.class));
        assertEquals("100", captor.getValue().getHeaders().getFirst("X-User-Id"));
        assertEquals("c@test.com", captor.getValue().getHeaders().getFirst("X-User-Email"));
        assertEquals("ROLE_CUSTOMER", captor.getValue().getHeaders().getFirst("X-User-Role"));
    }

    @Test
    @DisplayName("recordForCustomer keeps employee actor headers and sets customer subject in body")
    void recordForCustomer_SetsSubject() {
        var auth = new UsernamePasswordAuthenticationToken(
                "55", null, List.of(new SimpleGrantedAuthority("ROLE_DELIVERY_AGENT")));
        auth.setDetails("agent@test.com");
        SecurityContextHolder.getContext().setAuthentication(auth);
        when(restTemplate.postForEntity(anyString(), any(), eq(String.class)))
                .thenReturn(ResponseEntity.ok("ok"));

        recorder("http://auth-service").recordForCustomer(
                "STATUS_CHANGED", "TRK123", "Status changed to IN_TRANSIT", 100L, "customer@test.com");

        @SuppressWarnings("unchecked")
        ArgumentCaptor<HttpEntity<ActivityEventRequest>> captor = ArgumentCaptor.forClass(HttpEntity.class);
        verify(restTemplate).postForEntity(anyString(), captor.capture(), eq(String.class));
        assertEquals("55", captor.getValue().getHeaders().getFirst("X-User-Id"));
        assertEquals(100L, captor.getValue().getBody().getSubjectId());
        assertEquals("customer@test.com", captor.getValue().getBody().getSubjectEmail());
    }

    @Test
    @DisplayName("auth-service failure is swallowed, never thrown to caller")
    void record_FailureSwallowed() {
        when(restTemplate.postForEntity(anyString(), any(), eq(String.class)))
                .thenThrow(new RestClientException("auth down"));

        assertDoesNotThrow(() -> recorder("http://auth-service")
                .record("STATUS_CHANGED", "TRK123", "Status changed to IN_TRANSIT"));
    }
}
