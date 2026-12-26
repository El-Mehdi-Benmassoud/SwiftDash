package com.swiftdash.payment;

import com.swiftdash.payment.entity.Payment;
import com.swiftdash.payment.entity.Refund;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

class PaymentServiceDomainLogicTest {

    @Test
    void paymentDefaultsToPendingStatus() {
        Payment payment = new Payment();
        payment.setId(UUID.randomUUID());
        payment.setOrderId(UUID.randomUUID());
        payment.setAmount(new BigDecimal("100.00"));
        payment.setCurrency("USD");
        payment.setPaymentMethodId(UUID.randomUUID());

        assertThat(payment.getStatus()).isEqualTo(Payment.PaymentStatus.PENDING);
        assertThat(payment.getCurrency()).isEqualTo("USD");
        assertThat(payment.getRefundedAmount()).isEqualByComparingTo(BigDecimal.ZERO);
    }

    @Test
    void paymentCanMoveFromPendingToPaid() {
        Payment payment = new Payment();
        payment.setStatus(Payment.PaymentStatus.PENDING);

        payment.setStatus(Payment.PaymentStatus.PAID);
        assertThat(payment.getStatus()).isEqualTo(Payment.PaymentStatus.PAID);
    }

    @Test
    void paymentCanMoveFromPendingToFailed() {
        Payment payment = new Payment();
        payment.setStatus(Payment.PaymentStatus.PENDING);

        payment.setStatus(Payment.PaymentStatus.FAILED);
        assertThat(payment.getStatus()).isEqualTo(Payment.PaymentStatus.FAILED);
    }

    @Test
    void refundDefaultsToRequestedStatus() {
        Refund refund = new Refund();
        refund.setId(UUID.randomUUID());
        refund.setPaymentId(UUID.randomUUID());
        refund.setAmount(new BigDecimal("25.00"));

        assertThat(refund.getStatus()).isEqualTo(Refund.RefundStatus.REQUESTED);
        assertThat(refund.getAmount()).isEqualByComparingTo(new BigDecimal("25.00"));
    }

    @Test
    void refundCanBeApprovedThenProcessed() {
        Refund refund = new Refund();
        refund.setStatus(Refund.RefundStatus.REQUESTED);

        refund.setStatus(Refund.RefundStatus.APPROVED);
        assertThat(refund.getStatus()).isEqualTo(Refund.RefundStatus.APPROVED);

        refund.setStatus(Refund.RefundStatus.PROCESSED);
        assertThat(refund.getStatus()).isEqualTo(Refund.RefundStatus.PROCESSED);
    }

    @Test
    void refundCanBeRejected() {
        Refund refund = new Refund();
        refund.setStatus(Refund.RefundStatus.REQUESTED);

        refund.setStatus(Refund.RefundStatus.REJECTED);
        assertThat(refund.getStatus()).isEqualTo(Refund.RefundStatus.REJECTED);
    }
}
