package com.swiftdash.order.repository;

import com.swiftdash.order.entity.Cart;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface CartRepository extends JpaRepository<Cart, UUID> {
    Optional<Cart> findByUserId(java.util.UUID userId);
    Optional<Cart> findByUserIdAndRestaurantId(java.util.UUID userId, java.util.UUID restaurantId);
}