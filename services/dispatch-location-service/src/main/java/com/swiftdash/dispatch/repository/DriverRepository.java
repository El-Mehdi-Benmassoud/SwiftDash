package com.swiftdash.dispatch.repository;

import com.swiftdash.dispatch.entity.Driver;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface DriverRepository extends JpaRepository<Driver, UUID> {
    Optional<Driver> findByUserId(java.util.UUID userId);
    List<Driver> findByStatusAndIsOnline(com.swiftdash.dispatch.entity.Driver.DriverStatus status, boolean online);

    @Query("SELECT d FROM Driver d WHERE d.status = :status AND d.updatedAt > :since")
    List<Driver> findOnlineDriversSince(@Param("status") com.swiftdash.dispatch.entity.Driver.DriverStatus status, @Param("since") java.time.Instant since);
}