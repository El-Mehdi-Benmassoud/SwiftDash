package com.swiftdash.payment.controller;

import com.swiftdash.payment.dto.PaymentDto;
import com.swiftdash.payment.dto.RefundDto;
import com.swiftdash.payment.service.PaymentService;
import com.swiftdash.shared.exception.BadRequestException;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping
public class PaymentController {

    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    @GetMapping("/payments/{paymentId}")
    public ResponseEntity<PaymentDto> getPayment(@PathVariable UUID paymentId) {
        return ResponseEntity.ok(paymentService.getPayment(paymentId));
    }

    @PostMapping("/payments")
    public ResponseEntity<PaymentDto> createPayment(@RequestBody CreatePaymentRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(paymentService.createPayment(request.getOrderId(), request.getAmount(), request.getCurrency(), request.getPaymentMethodId()));
    }

    @PostMapping("/payments/{paymentId}/process")
    public ResponseEntity<PaymentDto> processPayment(@PathVariable UUID paymentId) {
        return ResponseEntity.ok(paymentService.processPayment(paymentId));
    }

    @PostMapping("/payments/{paymentId}/refund")
    public ResponseEntity<RefundDto> requestRefund(
            @PathVariable UUID paymentId,
            @Valid @RequestBody RefundRequest request) {
        return ResponseEntity.ok(paymentService.requestRefund(paymentId, request.getAmount(), request.getReason()));
    }

    @PostMapping("/refunds/{refundId}/process")
    public ResponseEntity<RefundDto> processRefund(
            @PathVariable UUID refundId,
            @Valid @RequestBody ProcessRefundRequest request) {
        return ResponseEntity.ok(paymentService.processRefund(refundId, request.isApprove()));
    }

    @GetMapping("/actuator/health")
    public ResponseEntity<String> health() {
        return ResponseEntity.ok("UP");
    }

    @PostMapping("/payments/webhooks/{provider}")
    public ResponseEntity<Map<String, String>> handleWebhook(
            @PathVariable String provider,
            @RequestBody Map<String, Object> payload,
            @RequestHeader(value = "X-Signature", required = false) String signature) {

        // Validate signature if provided
        if (signature != null && !signature.isBlank()) {
            // TODO: Verify HMAC signature against payload
            // For now, we log and accept
            // In production: validate signature against payload
        }

        // Process webhook based on provider
        switch (provider.toLowerCase()) {
            case "stripe":
                // Handle Stripe webhook events
                break;
            case "paypal":
                // Handle PayPal webhook events
                break;
            default:
                // Unknown provider, but we accept it
        }

        return ResponseEntity.ok(Map.of("status", "received"));
    }

    public static class CreatePaymentRequest {
        private UUID orderId;
        private java.math.BigDecimal amount;
        private String currency;
        private UUID paymentMethodId;

        public UUID getOrderId() { return orderId; }
        public void setOrderId(UUID orderId) { this.orderId = orderId; }
        public java.math.BigDecimal getAmount() { return amount; }
        public void setAmount(java.math.BigDecimal amount) { this.amount = amount; }
        public String getCurrency() { return currency; }
        public void setCurrency(String currency) { this.currency = currency; }
        public UUID getPaymentMethodId() { return paymentMethodId; }
        public void setPaymentMethodId(UUID paymentMethodId) { this.paymentMethodId = paymentMethodId; }
    }

    public static class RefundRequest {
        private java.math.BigDecimal amount;
        private String reason;

        public java.math.BigDecimal getAmount() { return amount; }
        public void setAmount(java.math.BigDecimal amount) { this.amount = amount; }
        public String getReason() { return reason; }
        public void setReason(String reason) { this.reason = reason; }
    }

    public static class ProcessRefundRequest {
        private boolean approve;

        public boolean isApprove() { return approve; }
        public void setApprove(boolean approve) { this.approve = approve; }
    }
}