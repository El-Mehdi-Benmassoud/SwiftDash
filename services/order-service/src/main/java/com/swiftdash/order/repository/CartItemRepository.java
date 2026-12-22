package com.swiftdash.order.repository;

import com.swiftdash.order.entity.CartItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface CartItemRepository extends JpaRepository<CartItem, UUID> {
    List<CartItem> findByCartId(java.util.UUID cartId);
    Optional<CartItem> findByCartIdAndMenuItemId(java.util.UUID cartId, java.util.UUID menuItemId);
}