package com.swiftdash.order.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;
import java.util.UUID;

public class CheckoutRequest {
    @NotNull
    private UUID idempotencyKey;

    @NotBlank
    private String deliveryAddress;

    private BigDecimal tip = BigDecimal.ZERO;

    private String promoCode;

    @NotNull
    private UUID paymentMethodId;

    public CheckoutRequest() {}

    public CheckoutRequest(UUID idempotencyKey, String deliveryAddress, BigDecimal tip, String promoCode, UUID paymentMethodId) {
        this.idempotencyKey = idempotencyKey;
        this.deliveryAddress = deliveryAddress;
        this.tip = tip;
        this.promoCode = promoCode;
        this.paymentMethodId = paymentMethodId;
    }

    public UUID getIdempotencyKey() { return idempotencyKey; }
    public void setIdempotencyKey(UUID idempotencyKey) { this.idempotencyKey = idempotencyKey; }

    public String getDeliveryAddress() { return deliveryAddress; }
    public void setDeliveryAddress(String deliveryAddress) { this.deliveryAddress = deliveryAddress; }

    public BigDecimal getTip() { return tip; }
    public void setTip(BigDecimal tip) { this.tip = tip; }

    public String getPromoCode() { return promoCode; }
    public void setPromoCode(String promoCode) { this.promoCode = promoCode; }

    public UUID getPaymentMethodId() { return paymentMethodId; }
    public void setPaymentMethodId(UUID paymentMethodId) { this.paymentMethodId = paymentMethodId; }
}