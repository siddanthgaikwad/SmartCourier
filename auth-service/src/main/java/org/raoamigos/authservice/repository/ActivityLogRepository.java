package org.raoamigos.authservice.repository;

import org.raoamigos.authservice.entity.ActivityLog;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ActivityLogRepository extends JpaRepository<ActivityLog, Long> {

    List<ActivityLog> findByActorIdOrderByCreatedAtDescIdDesc(Long actorId, Pageable pageable);

    /**
     * Customer-portal shipment updates only — real shipment events for this
     * customer, nothing generic. An event qualifies only when it has a
     * tracking number (entityId) on a DELIVERY/SHIPMENT entity and belongs
     * to the customer: subjectId = owning customer (all current events), or
     * legacy SHIPMENT_CREATED rows recorded with the customer as actor.
     * Login/signup/assignment/internal events and legacy generic rows
     * without a tracking number/subject shipment are excluded, so a
     * customer with no shipments gets an empty list.
     */
    @Query("SELECT a FROM ActivityLog a WHERE "
            + "(a.subjectId = :customerId OR (a.actorId = :customerId AND a.action = 'SHIPMENT_CREATED')) AND "
            + "a.action IN ('SHIPMENT_CREATED', 'STATUS_CHANGED', 'DELIVERED') AND "
            + "a.entityId IS NOT NULL AND TRIM(a.entityId) <> '' AND "
            + "UPPER(a.entityType) IN ('DELIVERY', 'SHIPMENT') "
            + "ORDER BY a.createdAt DESC, a.id DESC")
    List<ActivityLog> findCustomerShipmentActivity(@Param("customerId") Long customerId, Pageable pageable);

    @Query("SELECT a FROM ActivityLog a WHERE "
            + "(:actorId IS NULL OR a.actorId = :actorId) AND "
            + "(:actorEmail IS NULL OR LOWER(a.actorEmail) = LOWER(:actorEmail)) AND "
            + "(:action IS NULL OR a.action = :action) "
            + "ORDER BY a.createdAt DESC, a.id DESC")
    List<ActivityLog> findFiltered(@Param("actorId") Long actorId,
                                   @Param("actorEmail") String actorEmail,
                                   @Param("action") String action,
                                   Pageable pageable);
}
