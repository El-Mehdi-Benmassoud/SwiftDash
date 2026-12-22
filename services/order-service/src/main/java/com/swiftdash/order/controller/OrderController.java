package com.swiftdash.order.controller;

import com.swiftdash.order.dto.CartDto;
import com.swiftdash.order.dto.CartItemDto;
import com.swiftdash.order.dto.CartItemRequest;
import com.swiftdash.order.dto.CartItemUpdateRequest;
import com.swiftdash.order.dto.CheckoutRequest;
import com.swiftdash.order.dto.CancelRequest;
import com.swiftdash.order.dto.FsmTransitionRequest;
import com.swiftdash.order.dto.OrderDto;
import com.swiftdash.order.dto.OrderStatusResponse;
import com.swiftdash.order.dto.PaginatedOrders;
import com.swiftdash.order.service.OrderService;
import com.swiftdash.shared.exception.BadRequestException;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    // ==================== CART ENDPOINTS ====================

    @GetMapping("/cart")
    public ResponseEntity<CartDto> getCart() {
        // TODO: Get userId from JWT
        UUID userId = UUID.randomUUID(); // TODO: Extract from JWT
        return ResponseEntity.ok(orderService.getCart(userId));
    }

    @PostMapping("/cart/items")
    public ResponseEntity<CartDto> addCartItem(@Valid @RequestBody CartItemRequest request) {
        UUID userId = UUID.randomUUID(); // TODO: Extract from JWT
        return ResponseEntity.ok(orderService.addCartItem(userId, request));
    }

    @PatchMapping("/cart/items/{itemId}")
    public ResponseEntity<CartDto> updateCartItem(
            @PathVariable UUID itemId,
            @Valid @RequestBody CartItemUpdateRequest request) {
        UUID userId = UUID.randomUUID(); // TODO: Extract from JWT
        return ResponseEntity.ok(orderService.updateCartItem(userId, itemId, request));
    }

    @DeleteMapping("/cart/items/{itemId}")
    public ResponseEntity<CartDto> removeCartItem(@PathVariable UUID itemId) {
        UUID userId = UUID.randomUUID(); // TODO: Extract from JWT
        return ResponseEntity.ok(orderService.removeCartItem(userId, itemId));
    }

    @PostMapping("/cart/checkout")
    public ResponseEntity<OrderDto> checkout(@Valid @RequestBody CheckoutRequest request) {
        UUID userId = UUID.randomUUID(); // TODO: Extract from JWT
        return ResponseEntity.status(HttpStatus.CREATED).body(orderService.checkout(userId, request));
    }

    // ==================== ORDER ENDPOINTS ====================

    @GetMapping("/orders")
    public ResponseEntity<com.swiftdash.order.dto.PaginatedOrders> listOrders(
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        UUID userId = UUID.randomUUID(); // TODO: Extract from JWT
        return ResponseEntity.ok(orderService.listOrders(userId, status, page, size));
    }

    @GetMapping("/orders/{orderId}")
    public ResponseEntity<com.swiftdash.order.dto.OrderDto> getOrder(@PathVariable UUID orderId) {
        return ResponseEntity.ok(orderService.getOrder(orderId));
    }

    @GetMapping("/orders/{orderId}/status")
    public ResponseEntity<com.swiftdash.order.dto.OrderStatusResponse> getOrderStatus(@PathVariable UUID orderId) {
        return ResponseEntity.ok(orderService.getOrderStatus(orderId));
    }

    @PostMapping("/orders/{orderId}/cancel")
    public ResponseEntity<com.swiftdash.order.dto.OrderDto> cancelOrder(
            @PathVariable UUID orderId,
            @Valid @RequestBody CancelRequest request) {
        return ResponseEntity.ok(orderService.cancelOrder(orderId, request));
    }

    @PostMapping("/orders/{orderId}/fsm-transition")
    public ResponseEntity<com.swiftdash.order.dto.OrderDto> fsmTransition(
            @PathVariable UUID orderId,
            @Valid @RequestBody FsmTransitionRequest request) {
        return ResponseEntity.ok(orderService.fsmTransition(orderId, request));
    }

    @GetMapping("/actuator/health")
    public ResponseEntity<String> health() {
        return ResponseEntity.ok("UP");
    }
}