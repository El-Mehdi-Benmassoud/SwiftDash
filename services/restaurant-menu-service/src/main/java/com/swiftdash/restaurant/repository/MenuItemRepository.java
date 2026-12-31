package com.swiftdash.restaurant.repository;

import com.swiftdash.restaurant.entity.MenuItem;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface MenuItemRepository extends JpaRepository<MenuItem, UUID> {
    List<MenuItem> findByCategoryIdAndIsAvailableTrueOrderBySortOrderAsc(UUID categoryId);
    Optional<MenuItem> findByIdAndCategoryId(UUID id, UUID categoryId);

    @Query("SELECT mi FROM MenuItem mi JOIN mi.category mc WHERE mc.restaurantId = :restaurantId")
    List<MenuItem> findAllByRestaurantId(UUID restaurantId);

    @Query("SELECT mi FROM MenuItem mi JOIN mi.category mc WHERE mc.restaurantId = :restaurantId AND mi.isAvailable = true")
    List<MenuItem> findAllByRestaurantIdAndIsAvailableTrue(UUID restaurantId);

    @Query("SELECT mi FROM MenuItem mi JOIN mi.category mc WHERE mc.restaurantId = :restaurantId AND mc.isAvailable = true AND mi.isAvailable = true ORDER BY mc.sortOrder ASC, mi.sortOrder ASC")
    Page<MenuItem> findAllByRestaurantId(UUID restaurantId, Pageable pageable);

    @Query("SELECT mi FROM MenuItem mi JOIN mi.category mc WHERE mc.restaurantId = :restaurantId AND mc.isAvailable = true AND mi.isAvailable = true ORDER BY mc.sortOrder ASC, mi.sortOrder ASC")
    Page<MenuItem> findAllByRestaurantIdAndIsAvailableTrue(UUID restaurantId, Pageable pageable);

    Page<MenuItem> findByCategoryIdAndIsAvailableTrueOrderBySortOrderAsc(UUID categoryId, Pageable pageable);
}
