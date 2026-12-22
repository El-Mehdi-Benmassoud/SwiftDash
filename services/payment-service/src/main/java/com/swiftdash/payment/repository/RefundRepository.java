package com.swiftdash.payment.repository;

import com.swiftdash.payment.entity.Refund;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface RefundRepository extends JpaRepository<Refund, UUID> {
    Optional<Refund> findByPaymentId(UUID paymentId);
    Page<Refund> findByStatus(com.swiftdash.payment.entity.Refund.RefundStatus status, org.springframework.data.domain.Pageable pageable);
}