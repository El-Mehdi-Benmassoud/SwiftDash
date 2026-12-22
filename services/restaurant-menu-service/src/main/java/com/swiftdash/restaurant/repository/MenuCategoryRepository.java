package com.swiftdash.restaurant.repository;

import com.swiftdash.restaurant.entity.MenuCategory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface MenuCategoryRepository extends JpaRepository<MenuCategory, UUID> {
    List<MenuCategory> findByRestaurantIdAndIsAvailableTrueOrderBySortOrderAsc(UUID restaurantId);
    Page<MenuCategory> findByRestaurantIdAndIsAvailableTrueOrderBySortOrderAsc(UUID restaurantId, Pageable pageable);
    Optional<MenuCategory> findByIdAndRestaurantId(UUID id, UUID restaurantId);
}
