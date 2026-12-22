package com.swiftdash.restaurant.repository;

import com.swiftdash.restaurant.entity.Restaurant;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface RestaurantRepository extends JpaRepository<Restaurant, UUID> {
    List<Restaurant> findByOwnerUserId(UUID ownerUserId);
    Optional<Restaurant> findByIdAndIsActiveTrue(UUID id);
    List<Restaurant> findByIsOnlineTrueAndIsActiveTrue();
    Page<Restaurant> findByIsOnlineTrueAndIsActiveTrue(Pageable pageable);
    Page<Restaurant> findByIsOnlineFalseAndIsActiveTrue(Pageable pageable);
    Page<Restaurant> findByIsActiveTrue(Pageable pageable);
    Page<Restaurant> findByCuisineAndIsActiveTrue(String cuisine, Pageable pageable);
    Page<Restaurant> findByCuisineAndIsOnlineTrueAndIsActiveTrue(String cuisine, Boolean isOnline, Pageable pageable);
}
