package com.swiftdash.dispatch.repository;

import com.swiftdash.dispatch.entity.Dispatch;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface DispatchRepository extends JpaRepository<Dispatch, UUID> {
    Optional<Dispatch> findByOrderId(java.util.UUID orderId);
    List<Dispatch> findByDriverIdAndOfferStatus(java.util.UUID driverId, com.swiftdash.dispatch.entity.Dispatch.OfferStatus status);
    List<Dispatch> findByOfferStatus(com.swiftdash.dispatch.entity.Dispatch.OfferStatus status);

    @Query("SELECT d FROM Dispatch d WHERE d.offerStatus = :status AND d.expiresAt > :now")
    List<Dispatch> findPendingOffers(@Param("status") com.swiftdash.dispatch.entity.Dispatch.OfferStatus status, @Param("now") java.time.Instant now);
}