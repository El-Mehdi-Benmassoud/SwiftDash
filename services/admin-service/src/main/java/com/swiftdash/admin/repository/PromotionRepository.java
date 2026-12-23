package com.swiftdash.admin.repository;

import com.swiftdash.admin.entity.Promotion;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface PromotionRepository extends JpaRepository<Promotion, UUID> {
    Optional<Promotion> findByCode(String code);
    boolean existsByCode(String code);
    Page<Promotion> findAllByIsActiveTrue(org.springframework.data.domain.Pageable pageable);
}