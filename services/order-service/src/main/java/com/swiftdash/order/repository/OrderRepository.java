package com.swiftdash.order.repository;

import com.swiftdash.order.entity.Order;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface OrderRepository extends JpaRepository<Order, UUID> {
    Page<Order> findByCustomerUserId(UUID customerUserId, Pageable pageable);
    Page<Order> findByRestaurantId(UUID restaurantId, Pageable pageable);
    Page<Order> findByDriverUserId(UUID driverUserId, Pageable pageable);
    List<Order> findByStatusIn(List<com.swiftdash.order.entity.Order.OrderStatus> statuses);

    @Query("SELECT o FROM Order o LEFT JOIN FETCH o.items WHERE o.id = :id")
    Optional<Order> findByIdWithItems(UUID id);
}