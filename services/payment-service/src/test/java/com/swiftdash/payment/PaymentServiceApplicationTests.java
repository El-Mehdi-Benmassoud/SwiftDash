package com.swiftdash.payment;

import com.swiftdash.payment.dto.PaymentDto;
import com.swiftdash.payment.dto.RefundDto;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

class PaymentServiceApplicationTests {

    @Test
    void paymentServiceApplicationClassExists() {
        assertThat(com.swiftdash.payment.PaymentServiceApplication.class).isNotNull();
    }

    @Test
    void paymentDtoCarriesAmountCurrencyStatus() {
        PaymentDto dto = new PaymentDto();
        dto.setId(UUID.randomUUID());
        dto.setOrderId(UUID.randomUUID());
        dto.setAmount(new BigDecimal("42.50"));
        dto.setCurrency("USD");
        dto.setStatus("PAID");

        assertThat(dto.getAmount()).isEqualByComparingTo(new BigDecimal("42.50"));
        assertThat(dto.getCurrency()).isEqualTo("USD");
        assertThat(dto.getStatus()).isEqualTo("PAID");
    }

    @Test
    void refundDtoCarriesAmountAndStatus() {
        RefundDto dto = new RefundDto();
        dto.setId(UUID.randomUUID());
        dto.setPaymentId(UUID.randomUUID());
        dto.setAmount(new BigDecimal("15.00"));
        dto.setStatus("APPROVED");

        assertThat(dto.getAmount()).isEqualByComparingTo(new BigDecimal("15.00"));
        assertThat(dto.getStatus()).isEqualTo("APPROVED");
    }

    @Test
    void paymentStatusValuesCoverLifecycle() {
        assertThat(com.swiftdash.payment.entity.Payment.PaymentStatus.values())
            .containsExactly(
                com.swiftdash.payment.entity.Payment.PaymentStatus.PENDING,
                com.swiftdash.payment.entity.Payment.PaymentStatus.PAID,
                com.swiftdash.payment.entity.Payment.PaymentStatus.FAILED,
                com.swiftdash.payment.entity.Payment.PaymentStatus.REFUNDED,
                com.swiftdash.payment.entity.Payment.PaymentStatus.PARTIALLY_REFUNDED
            );
    }

    @Test
    void refundStatusValuesCoverLifecycle() {
        assertThat(com.swiftdash.payment.entity.Refund.RefundStatus.values())
            .containsExactly(
                com.swiftdash.payment.entity.Refund.RefundStatus.REQUESTED,
                com.swiftdash.payment.entity.Refund.RefundStatus.APPROVED,
                com.swiftdash.payment.entity.Refund.RefundStatus.PROCESSED,
                com.swiftdash.payment.entity.Refund.RefundStatus.REJECTED
            );
    }
}
