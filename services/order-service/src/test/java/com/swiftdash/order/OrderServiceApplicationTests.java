package com.swiftdash.order;

import com.swiftdash.order.dto.CancelRequest;
import com.swiftdash.order.dto.CheckoutRequest;
import com.swiftdash.order.dto.FsmTransitionRequest;
import com.swiftdash.order.entity.Order;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

class OrderServiceApplicationTests {

    @Test
    void orderServiceApplicationClassExists() {
        assertThat(com.swiftdash.order.OrderServiceApplication.class).isNotNull();
    }

    @Test
    void cancelRequestHoldsReason() {
        CancelRequest req = new CancelRequest();
        req.setCancellationReason("Customer changed mind");

        assertThat(req.getCancellationReason()).isEqualTo("Customer changed mind");
    }

    @Test
    void checkoutRequestHoldsAddressAndTip() {
        CheckoutRequest req = new CheckoutRequest();
        req.setIdempotencyKey(UUID.randomUUID().toString());
        req.setDeliveryAddress("123 Main St");
        req.setTip(new BigDecimal("5.00"));
        req.setPaymentMethodId(UUID.randomUUID());

        assertThat(req.getDeliveryAddress()).isEqualTo("123 Main St");
        assertThat(req.getTip()).isEqualByComparingTo(new BigDecimal("5.00"));
        assertThat(req.getIdempotencyKey()).isNotBlank();
    }

    @Test
    void fsmTransitionRequestHoldsTargetStatus() {
        FsmTransitionRequest req = new FsmTransitionRequest();
        req.setTo("confirmed");

        assertThat(req.getTo()).isEqualTo("confirmed");
    }

    @Test
    void orderStatusEnumHasExpectedTerminalStates() {
        assertThat(Order.OrderStatus.values())
            .contains(Order.OrderStatus.CREATED, Order.OrderStatus.CONFIRMED,
                Order.OrderStatus.PREPARING, Order.OrderStatus.CANCELLED);
    }
}
