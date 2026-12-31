package org.raoamigos.deliveryservice.repository;

import org.raoamigos.deliveryservice.entity.CustomerFeedback;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CustomerFeedbackRepository extends JpaRepository<CustomerFeedback, Long> {

    List<CustomerFeedback> findAllByOrderByCreatedAtDesc();

    List<CustomerFeedback> findByCustomerIdOrderByCreatedAtDesc(Long customerId);
}
