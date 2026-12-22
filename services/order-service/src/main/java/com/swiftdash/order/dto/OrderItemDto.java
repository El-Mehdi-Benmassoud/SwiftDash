package com.swiftdash.order.dto;

import java.math.BigDecimal;
import java.util.UUID;

public class OrderItemDto {
    private UUID id;
    private UUID orderId;
    private UUID menuItemId;
    private Integer quantity;
    private BigDecimal unitPrice;
    private UUID substituteOf;

    public OrderItemDto() {}

    public OrderItemDto(UUID id, UUID orderId, UUID menuItemId, Integer quantity, BigDecimal unitPrice, UUID substituteOf) {
        this.id = id;
        this.orderId = orderId;
        this.menuItemId = menuItemId;
        this.quantity = quantity;
        this.unitPrice = unitPrice;
        this.substituteOf = substituteOf;
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }

    public UUID getOrderId() { return orderId; }
    public void setOrderId(UUID orderId) { this.orderId = orderId; }

    public UUID getMenuItemId() { return menuItemId; }
    public void setMenuItemId(UUID menuItemId) { this.menuItemId = menuItemId; }

    public Integer getQuantity() { return quantity; }
    public void setQuantity(Integer quantity) { this.quantity = quantity; }

    public BigDecimal getUnitPrice() { return unitPrice; }
    public void setUnitPrice(BigDecimal unitPrice) { this.unitPrice = unitPrice; }

    public UUID getSubstituteOf() { return substituteOf; }
    public void setSubstituteOf(UUID substituteOf) { this.substituteOf = substituteOf; }
}