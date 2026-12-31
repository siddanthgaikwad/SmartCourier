package org.raoamigos.authservice.service;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.raoamigos.authservice.dto.ActivityLogDTO;
import org.raoamigos.authservice.dto.CustomerActivityDTO;
import org.raoamigos.authservice.entity.ActivityLog;
import org.raoamigos.authservice.entity.Role;
import org.raoamigos.authservice.entity.User;
import org.raoamigos.authservice.repository.ActivityLogRepository;
import org.raoamigos.authservice.repository.UserRepository;
import org.springframework.data.domain.Pageable;

import java.time.Instant;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

/**
 * ActivityLogService unit tests: recording must never fail the caller,
 * values are normalised, and read limits are clamped.
 */
@ExtendWith(MockitoExtension.class)
class ActivityLogServiceTest {

    @Mock private ActivityLogRepository activityLogRepository;
    @Mock private UserRepository userRepository;
    @InjectMocks private ActivityLogService activityLogService;

    @Test
    @DisplayName("record() saves normalised entry (upper-case action, ROLE_ prefix, truncated details)")
    void record_ShouldNormaliseAndSave() {
        when(activityLogRepository.save(any(ActivityLog.class))).thenAnswer(inv -> inv.getArgument(0));

        ActivityLogDTO result = activityLogService.record(7L, " agent@test.com ", "delivery_agent",
                "delivery_delivered", "SHIPMENT", "42", "x".repeat(1500));

        ArgumentCaptor<ActivityLog> captor = ArgumentCaptor.forClass(ActivityLog.class);
        verify(activityLogRepository).save(captor.capture());
        ActivityLog saved = captor.getValue();
        assertEquals(7L, saved.getActorId());
        assertEquals("agent@test.com", saved.getActorEmail());
        assertEquals("ROLE_DELIVERY_AGENT", saved.getActorRole());
        assertEquals("DELIVERY_DELIVERED", saved.getAction());
        assertEquals("SHIPMENT", saved.getEntityType());
        assertEquals("42", saved.getEntityId());
        assertEquals(1000, saved.getDetails().length());
        assertNotNull(result);
        assertEquals("DELIVERY_DELIVERED", result.getAction());
    }

    @Test
    @DisplayName("record() swallows repository failures and returns null instead of throwing")
    void record_WhenRepositoryFails_ShouldNotThrow() {
        when(activityLogRepository.save(any(ActivityLog.class)))
                .thenThrow(new RuntimeException("db down"));

        ActivityLogDTO result = assertDoesNotThrow(() -> activityLogService.record(
                1L, "a@test.com", "ROLE_ADMIN", "LOGIN", "USER", "1", "details"));
        assertNull(result);
    }

    @Test
    @DisplayName("record() skips blank actions without touching the repository")
    void record_WhenActionBlank_ShouldSkip() {
        assertNull(activityLogService.record(1L, "a@test.com", "ROLE_ADMIN", "  ", "USER", "1", "d"));
        verify(activityLogRepository, never()).save(any());
    }

    @Test
    @DisplayName("getMyActivity() clamps limit to [default 100 .. max 500]")
    void getMyActivity_ShouldClampLimit() {
        when(activityLogRepository.findByActorIdOrderByCreatedAtDescIdDesc(eq(7L), any(Pageable.class)))
                .thenReturn(List.of());

        activityLogService.getMyActivity(7L, 0);
        activityLogService.getMyActivity(7L, 10_000);
        activityLogService.getMyActivity(7L, 25);

        ArgumentCaptor<Pageable> captor = ArgumentCaptor.forClass(Pageable.class);
        verify(activityLogRepository, times(3))
                .findByActorIdOrderByCreatedAtDescIdDesc(eq(7L), captor.capture());
        assertEquals(100, captor.getAllValues().get(0).getPageSize());
        assertEquals(500, captor.getAllValues().get(1).getPageSize());
        assertEquals(25, captor.getAllValues().get(2).getPageSize());
    }

    @Test
    @DisplayName("getCustomerActivity() returns friendly shipment updates with no actor details")
    void getCustomerActivity_ShouldSanitise() {
        ActivityLog status = ActivityLog.builder().id(3L).actorId(55L)
                .actorEmail("agent@test.com").actorRole("ROLE_DELIVERY_AGENT")
                .subjectId(100L).subjectEmail("customer@test.com")
                .action("STATUS_CHANGED").entityType("DELIVERY").entityId("TRK123")
                .details("Status changed to OUT_FOR_DELIVERY by agent 55").build();
        when(activityLogRepository.findCustomerShipmentActivity(eq(100L), any(Pageable.class)))
                .thenReturn(List.of(status));

        List<CustomerActivityDTO> result = activityLogService.getCustomerActivity(100L, 100);

        assertEquals(1, result.size());
        assertEquals("TRK123", result.get(0).getTrackingNumber());
        assertEquals("Your shipment is out for delivery.", result.get(0).getMessage());
        assertFalse(result.get(0).toString().contains("agent@test.com"));
        assertFalse(result.get(0).toString().contains("55"));
    }

    @Test
    @DisplayName("getActivity() upper-cases the action filter and passes actor filters through")
    void getActivity_ShouldNormaliseActionFilter() {
        when(activityLogRepository.findFiltered(eq(7L), isNull(), eq("LOGIN"), any(Pageable.class)))
                .thenReturn(List.of());

        List<ActivityLogDTO> result = activityLogService.getActivity(7L, null, "login", 100);

        assertTrue(result.isEmpty());
        verify(activityLogRepository).findFiltered(eq(7L), isNull(), eq("LOGIN"), any(Pageable.class));
    }

    @Test
    @DisplayName("getActivity() labels USER entities by sequence within role, not database id")
    void getActivity_ShouldLabelByRoleSequence() {
        // Database ids have gaps (deleted/reset accounts 1-3): the only
        // Super Admin is id 4, first Customer id 5, first Admin id 6.
        User superAdmin = user(4L, Role.ROLE_SUPER_ADMIN, "2026-12-30T10:00:00Z");
        User customer1 = user(5L, Role.ROLE_CUSTOMER, "2026-12-30T11:00:00Z");
        User admin1 = user(6L, Role.ROLE_ADMIN, "2026-12-30T12:00:00Z");
        User agent1 = user(9L, Role.ROLE_DELIVERY_AGENT, "2026-12-30T13:00:00Z");
        User customer2 = user(10L, Role.ROLE_CUSTOMER, "2026-12-30T14:00:00Z");
        User admin2 = user(11L, Role.ROLE_ADMIN, "2026-12-30T15:00:00Z");
        List<User> all = List.of(admin2, customer2, agent1, admin1, customer1, superAdmin);
        when(userRepository.findAllById(any())).thenReturn(all);
        when(userRepository.findByRoleIn(anyList())).thenReturn(all);

        List<ActivityLog> logs = List.of(
                log(1L, 4L, "ROLE_SUPER_ADMIN", "LOGIN", "USER", "4", "ROLE_SUPER_ADMIN logged in"),
                log(2L, 4L, "ROLE_SUPER_ADMIN", "ADMIN_CREATED", "USER", "6", "Created ROLE_ADMIN account"),
                log(3L, 5L, "ROLE_CUSTOMER", "SIGNUP", "USER", "5", "Customer signed up"),
                log(4L, 6L, "ROLE_ADMIN", "DELIVERY_AGENT_CREATED", "USER", "9", "Created ROLE_DELIVERY_AGENT account"),
                log(5L, 11L, "ROLE_ADMIN", "LOGIN", "USER", "11", "ROLE_ADMIN logged in"),
                log(6L, 10L, "ROLE_CUSTOMER", "LOGIN", "USER", "10", "ROLE_CUSTOMER logged in"),
                log(7L, 9L, "ROLE_DELIVERY_AGENT", "DELIVERED", "DELIVERY", "TRK123", "Delivered"),
                log(8L, 6L, "ROLE_ADMIN", "USER_DELETED", "USER", "2", "Deleted ROLE_CUSTOMER account old@test.com"));
        when(activityLogRepository.findFiltered(isNull(), isNull(), isNull(), any(Pageable.class)))
                .thenReturn(logs);

        List<ActivityLogDTO> result = activityLogService.getActivity(null, null, null, 100);

        assertEquals("Super Admin", result.get(0).getEntityLabel());
        assertEquals("Super Admin", result.get(0).getActorLabel());
        assertEquals("Admin ID-1", result.get(1).getEntityLabel());
        assertEquals("Customer ID-1", result.get(2).getEntityLabel());
        assertEquals("Delivery Agent ID-1", result.get(3).getEntityLabel());
        assertEquals("Admin ID-1", result.get(3).getActorLabel());
        assertEquals("Admin ID-2", result.get(4).getEntityLabel());
        assertEquals("Customer ID-2", result.get(5).getEntityLabel());
        assertEquals("Delivery TRK123", result.get(6).getEntityLabel());
        assertEquals("Delivery Agent ID-1", result.get(6).getActorLabel());
        // Deleted account: role shown, no invented sequence number.
        assertEquals("Customer (deleted)", result.get(7).getEntityLabel());
    }

    private static User user(Long id, Role role, String createdAt) {
        return User.builder().id(id).username("u" + id).email("u" + id + "@test.com")
                .password("x").role(role).createdAt(Instant.parse(createdAt)).build();
    }

    private static ActivityLog log(Long id, Long actorId, String actorRole, String action,
                                   String entityType, String entityId, String details) {
        return ActivityLog.builder().id(id).actorId(actorId).actorRole(actorRole)
                .action(action).entityType(entityType).entityId(entityId).details(details).build();
    }

    @Test
    @DisplayName("getCustomerActivity() drops legacy generic rows without tracking/subject shipment")
    void getCustomerActivity_ShouldDropGenericLegacyRows() {
        List<ActivityLog> rows = List.of(
                // Real current event: subject = customer, tracking number present.
                ActivityLog.builder().id(1L).actorId(55L).subjectId(100L)
                        .action("STATUS_CHANGED").entityType("DELIVERY").entityId("TRK123")
                        .details("Status changed to IN_TRANSIT").build(),
                // Legacy booked event: customer as actor, no subject, tracking present.
                ActivityLog.builder().id(2L).actorId(100L)
                        .action("SHIPMENT_CREATED").entityType("DELIVERY").entityId("TRK100")
                        .details("Shipment created").build(),
                // Legacy generic rows: no tracking number / blank / USER entity /
                // no subject shipment / non-shipment action. All must drop.
                ActivityLog.builder().id(3L).actorId(100L).subjectId(100L)
                        .action("STATUS_CHANGED").entityType("DELIVERY").entityId(null)
                        .details("Status changed").build(),
                ActivityLog.builder().id(4L).actorId(100L).subjectId(100L)
                        .action("SHIPMENT_CREATED").entityType("DELIVERY").entityId("  ")
                        .details("Shipment created").build(),
                ActivityLog.builder().id(5L).actorId(100L).subjectId(100L)
                        .action("DELIVERED").entityType("USER").entityId("100")
                        .details("Delivered").build(),
                ActivityLog.builder().id(6L).actorId(100L)
                        .action("STATUS_CHANGED").entityType("DELIVERY").entityId("TRK999")
                        .details("Status changed to IN_TRANSIT").build(),
                ActivityLog.builder().id(7L).actorId(100L).subjectId(100L)
                        .action("LOGIN").entityType("USER").entityId("100")
                        .details("ROLE_CUSTOMER logged in").build(),
                // Another customer's shipment must not leak in.
                ActivityLog.builder().id(8L).actorId(55L).subjectId(200L)
                        .action("DELIVERED").entityType("DELIVERY").entityId("TRK200")
                        .details("Package delivered").build());
        when(activityLogRepository.findCustomerShipmentActivity(eq(100L), any(Pageable.class)))
                .thenReturn(rows);

        List<CustomerActivityDTO> result = activityLogService.getCustomerActivity(100L, 100);

        assertEquals(2, result.size());
        assertEquals("TRK123", result.get(0).getTrackingNumber());
        assertEquals("TRK100", result.get(1).getTrackingNumber());
    }

    @Test
    @DisplayName("getCustomerActivity() is empty for a customer with no shipments")
    void getCustomerActivity_NoShipments_ShouldBeEmpty() {
        when(activityLogRepository.findCustomerShipmentActivity(eq(100L), any(Pageable.class)))
                .thenReturn(List.of(
                        ActivityLog.builder().id(1L).actorId(100L).subjectId(100L)
                                .action("SHIPMENT_CREATED").entityType(null).entityId(null)
                                .details("generic legacy row").build()));

        assertTrue(activityLogService.getCustomerActivity(100L, 100).isEmpty());
    }
}
