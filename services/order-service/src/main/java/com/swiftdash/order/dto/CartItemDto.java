package com.swiftdash.order.dto;

import java.math.BigDecimal;
import java.util.UUID;

public class CartItemDto {
    private UUID id;
    private UUID cartId;
    private UUID menuItemId;
    private Integer quantity;
    private BigDecimal unitPrice;
    private String notes;

    public CartItemDto() {}

    public CartItemDto(UUID id, UUID cartId, UUID menuItemId, Integer quantity, BigDecimal unitPrice, String notes) {
        this.id = id;
        this.cartId = cartId;
        this.menuItemId = menuItemId;
        this.quantity = quantity;
        this.unitPrice = unitPrice;
        this.notes = notes;
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }

    public UUID getCartId() { return cartId; }
    public void setCartId(UUID cartId) { this.cartId = cartId; }

    public UUID getMenuItemId() { return menuItemId; }
    public void setMenuItemId(UUID menuItemId) { this.menuItemId = menuItemId; }

    public Integer getQuantity() { return quantity; }
    public void setQuantity(Integer quantity) { this.quantity = quantity; }

    public BigDecimal getUnitPrice() { return unitPrice; }
    public void setUnitPrice(BigDecimal unitPrice) { this.unitPrice = unitPrice; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }

    public BigDecimal getSubtotal() {
        return unitPrice != null && quantity != null
            ? unitPrice.multiply(BigDecimal.valueOf(quantity))
            : BigDecimal.ZERO;
    }
}