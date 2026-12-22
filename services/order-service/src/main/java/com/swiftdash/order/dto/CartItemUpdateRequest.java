package com.swiftdash.order.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public class CartItemUpdateRequest {
    @NotNull
    @Min(0)
    private Integer quantity;

    public CartItemUpdateRequest() {}

    public CartItemUpdateRequest(Integer quantity) {
        this.quantity = quantity;
    }

    public Integer getQuantity() { return quantity; }
    public void setQuantity(Integer quantity) { this.quantity = quantity; }
}