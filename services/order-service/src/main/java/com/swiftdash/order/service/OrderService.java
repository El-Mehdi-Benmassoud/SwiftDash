package com.swiftdash.order.service;

import com.swiftdash.order.dto.CartDto;
import com.swiftdash.order.dto.CartItemDto;
import com.swiftdash.order.dto.CartItemRequest;
import com.swiftdash.order.dto.CartItemUpdateRequest;
import com.swiftdash.order.dto.CheckoutRequest;
import com.swiftdash.order.dto.CancelRequest;
import com.swiftdash.order.dto.FsmTransitionRequest;
import com.swiftdash.order.dto.OrderDto;
import com.swiftdash.order.dto.OrderItemDto;
import com.swiftdash.order.dto.OrderStatusResponse;
import com.swiftdash.order.dto.PaginatedOrders;
import com.swiftdash.order.entity.Cart;
import com.swiftdash.order.entity.CartItem;
import com.swiftdash.order.entity.Order;
import com.swiftdash.order.entity.OrderItem;
import com.swiftdash.order.repository.CartItemRepository;
import com.swiftdash.order.entity.Cart;
import com.swiftdash.order.entity.CartItem;
import com.swiftdash.order.entity.Order;
import com.swiftdash.order.entity.OrderItem;
import com.swiftdash.order.repository.CartItemRepository;
import com.swiftdash.order.repository.CartRepository;
import com.swiftdash.order.repository.OrderItemRepository;
import com.swiftdash.order.repository.OrderRepository;
import com.swiftdash.shared.exception.BadRequestException;
import com.swiftdash.shared.exception.ConflictException;
import com.swiftdash.shared.exception.NotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class OrderService {

    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final KafkaTemplate<String, Object> kafkaTemplate;

    // ==================== CART OPERATIONS ====================

    public CartDto getCart(UUID userId) {
        Cart cart = cartRepository.findByUserId(userId)
            .orElseGet(() -> {
                Cart newCart = new Cart();
                newCart.setUserId(null); // Will be set when user adds first item
                return cartRepository.save(newCart);
            });
        return toCartDto(cart);
    }

    @Transactional
    public CartDto addCartItem(UUID userId, CartItemRequest request) {
        Cart cart = cartRepository.findByUserId(userId)
            .orElseGet(() -> {
                Cart newCart = new Cart();
                newCart.setUserId(userId);
                newCart.setVersion(0);
                return cartRepository.save(newCart);
            });

        // Check if item already in cart
        Optional<CartItem> existingItem = cartItemRepository.findByCartIdAndMenuItemId(cart.getId(), request.getMenuItemId());

        if (existingItem.isPresent()) {
            CartItem item = existingItem.get();
            item.setQuantity(item.getQuantity() + request.getQuantity());
            if (request.getNotes() != null) {
                item.setNotes(request.getNotes());
            }
            cartItemRepository.save(item);
        } else {
            CartItem newItem = new CartItem();
            newItem.setCart(cart);
            newItem.setMenuItemId(request.getMenuItemId());
            newItem.setQuantity(request.getQuantity());
            newItem.setUnitPrice(BigDecimal.ZERO); // Will be populated from menu service
            newItem.setNotes(request.getNotes());
            cartItemRepository.save(newItem);
        }

        cart.setVersion(cart.getVersion() + 1);
        cartRepository.save(cart);

        // TODO: Publish outbox event for cart update
        return toCartDto(cart);
    }

    @Transactional
    public CartDto updateCartItem(UUID userId, UUID itemId, CartItemUpdateRequest request) {
        Cart cart = cartRepository.findByUserId(userId)
            .orElseThrow(() -> new com.swiftdash.shared.exception.NotFoundException("CART_NOT_FOUND", "Cart not found"));

        CartItem item = cartItemRepository.findById(itemId)
            .orElseThrow(() -> new com.swiftdash.shared.exception.NotFoundException("CART_ITEM_NOT_FOUND", "Cart item not found"));

        if (!item.getCart().getId().equals(cart.getId())) {
            throw new com.swiftdash.shared.exception.BadRequestException("ITEM_NOT_IN_CART", "Item not in this cart");
        }

        if (request.getQuantity() == 0) {
            cartItemRepository.delete(item);
        } else {
            item.setQuantity(request.getQuantity());
            cartItemRepository.save(item);
        }

        cart.setVersion(cart.getVersion() + 1);
        cartRepository.save(cart);

        return toCartDto(cart);
    }

    @Transactional
    public CartDto removeCartItem(UUID userId, UUID itemId) {
        Cart cart = cartRepository.findByUserId(userId)
            .orElseThrow(() -> new com.swiftdash.shared.exception.NotFoundException("CART_NOT_FOUND", "Cart not found"));

        CartItem item = cartItemRepository.findById(itemId)
            .orElseThrow(() -> new com.swiftdash.shared.exception.NotFoundException("CART_ITEM_NOT_FOUND", "Cart item not found"));

        if (!item.getCart().getId().equals(cart.getId())) {
            throw new com.swiftdash.shared.exception.BadRequestException("ITEM_NOT_IN_CART", "Item not in this cart");
        }

        cartItemRepository.delete(item);
        cart.setVersion(cart.getVersion() + 1);
        cartRepository.save(cart);

        return toCartDto(cart);
    }

    @Transactional
    public OrderDto checkout(UUID userId, CheckoutRequest request) {
        Cart cart = cartRepository.findByUserId(userId)
            .orElseThrow(() -> new com.swiftdash.shared.exception.NotFoundException("CART_EMPTY", "Cart is empty"));

        if (cart.getItems().isEmpty()) {
            throw new BadRequestException("CART_EMPTY", "Cannot checkout with empty cart");
        }

        // TODO: Validate idempotency key
        // TODO: Validate promo code
        // TODO: Call payment service to reserve payment
        // TODO: Create order with items

        // For now, create order directly
        Order order = new Order();
        order.setCustomerUserId(userId);
        order.setRestaurantId(cart.getRestaurantId());
        order.setStatus(Order.OrderStatus.CREATED);
        order.setSubtotal(cart.getSubtotal());
        order.setDeliveryFee(BigDecimal.ZERO); // TODO: Get from restaurant
        order.setTax(BigDecimal.ZERO);
        order.setTip(request.getTip());
        order.setTotal(cart.getSubtotal().add(request.getTip()));
        order.setPromoCode(request.getPromoCode());
        order.setDiscount(BigDecimal.ZERO);
        order.setDeliveryAddress(request.getDeliveryAddress());
        order.setPaymentStatus(Order.PaymentStatus.PENDING);

        // Create order items
        List<OrderItem> orderItems = cart.getItems().stream()
            .map(ci -> {
                OrderItem item = new OrderItem();
                item.setOrder(null); // Will be set after order saved
                item.setMenuItemId(ci.getMenuItemId());
                item.setQuantity(ci.getQuantity());
                item.setUnitPrice(ci.getUnitPrice());
                return item;
            })
            .collect(Collectors.toList());

        // TODO: Save order with items
        // Order saved = orderRepository.save(order);
        // for (OrderItem item : orderItems) { item.setOrder(saved); orderItemRepository.save(item); }

        // Clear cart
        cartItemRepository.deleteAll(cart.getItems());
        cart.getItems().clear();
        cart.setVersion(cart.getVersion() + 1);
        cartRepository.save(cart);

        // TODO: Publish order.created event to Kafka

        // TODO: Start Saga for payment reservation

        OrderDto dto = new OrderDto();
        dto.setId(UUID.randomUUID());
        dto.setStatus("CREATED");
        dto.setSubtotal(BigDecimal.ZERO);
        dto.setDeliveryFee(BigDecimal.ZERO);
        dto.setTax(BigDecimal.ZERO);
        dto.setTip(BigDecimal.ZERO);
        dto.setTotal(BigDecimal.ZERO);
        dto.setDiscount(BigDecimal.ZERO);
        dto.setEtaMin(0);
        dto.setPaymentStatus("PENDING");
        dto.setItems(List.of());
        return dto;
    }

    // ==================== ORDER OPERATIONS ====================

    public PaginatedOrders listOrders(UUID userId, String status, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<Order> orders = orderRepository.findByCustomerUserId(userId, PageRequest.of(page, size));

        List<OrderDto> content = orders.getContent().stream()
            .map(this::toOrderDto)
            .collect(Collectors.toList());

        return new PaginatedOrders(content, orders.getTotalElements(), page, size);
    }

    public OrderDto getOrder(UUID orderId) {
        Order order = orderRepository.findByIdWithItems(orderId)
            .orElseThrow(() -> new com.swiftdash.shared.exception.NotFoundException("ORDER_NOT_FOUND", "Order not found"));
        return toOrderDto(order);
    }

    @Transactional
    public OrderDto cancelOrder(UUID orderId, CancelRequest request) {
        Order order = orderRepository.findByIdWithItems(orderId)
            .orElseThrow(() -> new com.swiftdash.shared.exception.NotFoundException("ORDER_NOT_FOUND", "Order not found"));

        if (!order.getStatus().canCancel()) {
            throw new ConflictException("INVALID_STATE", "Cannot cancel order in current state: " + order.getStatus());
        }

        order.setStatus(Order.OrderStatus.CANCELLED);
        order.setCancelledAt(java.time.Instant.now());
        order.setCancellationReason(request.getCancellationReason());

        // TODO: Publish order.cancelled event
        // TODO: Saga compensation for payment refund
        // TODO: Release driver if assigned

        return toOrderDto(orderRepository.save(order));
    }

    @Transactional
    public OrderDto fsmTransition(UUID orderId, FsmTransitionRequest request) {
        Order order = orderRepository.findByIdWithItems(orderId)
            .orElseThrow(() -> new com.swiftdash.shared.exception.NotFoundException("ORDER_NOT_FOUND", "Order not found"));

        Order.OrderStatus newStatus;
        try {
            newStatus = Order.OrderStatus.valueOf(request.getTo().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new BadRequestException("INVALID_STATUS", "Invalid status: " + request.getTo());
        }

        if (!order.getStatus().canTransitionTo(newStatus)) {
            throw new ConflictException("INVALID_TRANSITION",
                "Cannot transition from " + order.getStatus() + " to " + newStatus);
        }

        order.setStatus(newStatus);

        // Update timestamps based on status
        java.time.Instant now = java.time.Instant.now();
        switch (newStatus) {
            case CONFIRMED -> order.setConfirmedAt(now);
            case READY_FOR_PICKUP -> order.setReadyAt(now);
            case PICKED_UP -> order.setPickedUpAt(now);
            case OUT_FOR_DELIVERY -> order.setPickedUpAt(now);
            case DELIVERED -> order.setDeliveredAt(now);
            case COMPLETED -> order.setCompletedAt(now);
            case CANCELLED -> order.setCancelledAt(now);
        }

        // TODO: Publish order.status.changed event

        return toOrderDto(orderRepository.save(order));
    }

    public OrderStatusResponse getOrderStatus(UUID orderId) {
        Order order = orderRepository.findById(orderId)
            .orElseThrow(() -> new com.swiftdash.shared.exception.NotFoundException("ORDER_NOT_FOUND", "Order not found"));

        return new OrderStatusResponse(
            order.getId(),
            order.getStatus().name(),
            order.getPaymentStatus().name(),
            order.getEtaMin(),
            null
        );
    }

    // ==================== HELPER METHODS ====================

    private CartDto toCartDto(Cart cart) {
        CartDto dto = new CartDto(
            cart.getId(),
            cart.getUserId(),
            cart.getRestaurantId(),
            cart.getVersion(),
            null,
            cart.getUpdatedAt()
        );

        if (cart.getItems() != null) {
            dto.setItems(cart.getItems().stream()
                .map(this::toCartItemDto)
                .collect(Collectors.toList()));
        }
        return dto;
    }

    private CartItemDto toCartItemDto(CartItem item) {
        return new CartItemDto(
            item.getId(),
            item.getCart().getId(),
            item.getMenuItemId(),
            item.getQuantity(),
            item.getUnitPrice(),
            item.getNotes()
        );
    }

    private OrderDto toOrderDto(Order order) {
        return new OrderDto(
            order.getId(),
            order.getCustomerUserId(),
            order.getRestaurantId(),
            order.getDriverUserId(),
            order.getStatus().name(),
            order.getSubtotal(),
            order.getDeliveryFee(),
            order.getTax(),
            order.getTip(),
            order.getTotal(),
            order.getPromoCode(),
            order.getDiscount(),
            order.getDeliveryAddress(),
            order.getEtaMin(),
            order.getPaymentStatus().name(),
            order.getConfirmedAt(),
            order.getReadyAt(),
            order.getPickedUpAt(),
            order.getDeliveredAt(),
            order.getCompletedAt(),
            order.getCancelledAt(),
            order.getCancellationReason(),
            order.getItems() != null ? order.getItems().stream()
                .map(this::toOrderItemDto)
                .collect(Collectors.toList()) : List.of(),
            order.getCreatedAt(),
            order.getUpdatedAt()
        );
    }

    private OrderItemDto toOrderItemDto(OrderItem item) {
        return new OrderItemDto(
            item.getId(),
            item.getOrder().getId(),
            item.getMenuItemId(),
            item.getQuantity(),
            item.getUnitPrice(),
            item.getSubstituteOf()
        );
    }
}