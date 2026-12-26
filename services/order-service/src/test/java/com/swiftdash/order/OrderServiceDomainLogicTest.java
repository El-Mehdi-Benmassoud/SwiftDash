package com.swiftdash.order;

import com.swiftdash.order.entity.Cart;
import com.swiftdash.order.entity.Order;
import com.swiftdash.order.entity.OrderItem;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

class OrderServiceDomainLogicTest {

    @Test
    void createdOrderCanTransitionToConfirmed() {
        Order order = new Order();
        order.setStatus(Order.OrderStatus.CREATED);

        assertThat(order.getStatus().canTransitionTo(Order.OrderStatus.CONFIRMED)).isTrue();
    }

    @Test
    void createdOrderCannotTransitionDirectlyToPreparing() {
        Order order = new Order();
        order.setStatus(Order.OrderStatus.CREATED);

        assertThat(order.getStatus().canTransitionTo(Order.OrderStatus.PREPARING)).isFalse();
    }

    @Test
    void confirmedOrderCanBeCancelled() {
        Order order = new Order();
        order.setStatus(Order.OrderStatus.CONFIRMED);

        assertThat(order.getStatus().canCancel()).isTrue();
        assertThat(order.getStatus().canTransitionTo(Order.OrderStatus.CANCELLED)).isTrue();
    }

    @Test
    void deliveredOrderCannotTransitionFurther() {
        Order order = new Order();
        order.setStatus(Order.OrderStatus.DELIVERED);

        assertThat(order.getStatus().canTransitionTo(Order.OrderStatus.COMPLETED)).isFalse();
        assertThat(order.getStatus().canCancel()).isFalse();
    }

    @Test
    void cancelledOrderIsTerminal() {
        Order order = new Order();
        order.setStatus(Order.OrderStatus.CANCELLED);

        assertThat(order.getStatus().canTransitionTo(Order.OrderStatus.CREATED)).isFalse();
        assertThat(order.getStatus().canTransitionTo(Order.OrderStatus.CONFIRMED)).isFalse();
        assertThat(order.getStatus().canTransitionTo(Order.OrderStatus.CANCELLED)).isFalse();
    }

    @Test
    void cartSubtotalIsZeroWhenEmpty() {
        Cart cart = new Cart();
        cart.setItems(java.util.Collections.emptyList());

        assertThat(cart.getSubtotal()).isEqualByComparingTo(BigDecimal.ZERO);
    }

    @Test
    void cartSubtotalSumsLineItems() {
        Cart cart = new Cart();
        OrderItem item1 = new OrderItem();
        item1.setMenuItemId(UUID.randomUUID());
        item1.setQuantity(2);
        item1.setUnitPrice(new BigDecimal("10.00"));
        OrderItem item2 = new OrderItem();
        item2.setMenuItemId(UUID.randomUUID());
        item2.setQuantity(1);
        item2.setUnitPrice(new BigDecimal("25.50"));
        cart.setItems(java.util.List.of(item1, item2));

        assertThat(cart.getSubtotal()).isEqualByComparingTo(new BigDecimal("45.50"));
    }

    @Test
    void orderItemStoresUnitPriceAndQuantity() {
        OrderItem item = new OrderItem();
        item.setQuantity(3);
        item.setUnitPrice(new BigDecimal("7.25"));

        assertThat(item.getQuantity()).isEqualTo(3);
        assertThat(item.getUnitPrice()).isEqualByComparingTo(new BigDecimal("7.25"));
    }
}
