package com.swiftdash.restaurant.repository;

import com.swiftdash.restaurant.entity.MenuItem;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface MenuItemRepository extends JpaRepository<MenuItem, UUID> {
    List<MenuItem> findByCategoryIdAndIsAvailableTrueOrderBySortOrderAsc(UUID categoryId);
    Optional<MenuItem> findByIdAndCategoryId(UUID id, UUID categoryId);
    List<MenuItem> findByRestaurantId(UUID restaurantId);
    List<MenuItem> findByRestaurantIdAndIsAvailableTrue(UUID restaurantId);
    Page<MenuItem> findByCategoryIdAndIsAvailableTrueOrderBySortOrderAsc(UUID categoryId, Pageable pageable);
    Page<MenuItem> findByRestaurantId(UUID restaurantId, Pageable pageable);
    Page<MenuItem> findByRestaurantIdAndIsAvailableTrue(UUID restaurantId, Pageable pageable);
}
