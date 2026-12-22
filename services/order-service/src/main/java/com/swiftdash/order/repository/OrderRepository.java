package com.swiftdash.order.repository;

import com.swiftdash.order.entity.Order;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface OrderRepository extends JpaRepository<Order, UUID> {
    Page<Order> findByCustomerUserId(UUID customerUserId, org.springframework.data.domain.Pageable pageable);
    Page<Order> findByRestaurantId(UUID restaurantId, org.springframework.data.domain.Pageable pageable);
    Page<Order> findByDriverUserId(UUID driverUserId, org.springframework.data.domain.Pageable pageable);
    List<Order> findByStatusIn(List<com.swiftdash.order.entity.Order.OrderStatus> statuses);
    Optional<Order> findByIdWithItems(UUID id);
}