package com.swiftdash.admin.repository;

import com.swiftdash.admin.entity.Zone;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface ZoneRepository extends JpaRepository<Zone, UUID> {
    Optional<Zone> findByName(String name);
    Page<Zone> findAllByIsActiveTrue(org.springframework.data.domain.Pageable pageable);
}