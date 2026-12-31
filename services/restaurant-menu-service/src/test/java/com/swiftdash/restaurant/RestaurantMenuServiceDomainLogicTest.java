package com.swiftdash.restaurant;

import com.swiftdash.restaurant.entity.MenuCategory;
import com.swiftdash.restaurant.entity.MenuItem;
import com.swiftdash.restaurant.entity.Restaurant;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

class RestaurantMenuServiceDomainLogicTest {

    @Test
    void restaurantDefaultsToOfflineAndActive() {
        Restaurant restaurant = new Restaurant();
        restaurant.setId(UUID.randomUUID());
        restaurant.setOwnerUserId(UUID.randomUUID());
        restaurant.setName("Burger Palace");
        restaurant.setCuisine("American");
        restaurant.setDeliveryFee(new BigDecimal("3.99"));
        restaurant.setMinOrder(new BigDecimal("15.00"));

        assertThat(restaurant.isOnline()).isFalse();
        assertThat(restaurant.isActive()).isTrue();
        assertThat(restaurant.getName()).isEqualTo("Burger Palace");
    }

    @Test
    void restaurantCanToggleOnlineStatus() {
        Restaurant restaurant = new Restaurant();
        restaurant.setOnline(false);
        assertThat(restaurant.isOnline()).isFalse();

        restaurant.setOnline(true);
        assertThat(restaurant.isOnline()).isTrue();
    }

    @Test
    void menuItemDefaultsToAvailableAndInStock() {
        MenuItem item = new MenuItem();
        item.setId(UUID.randomUUID());
        MenuCategory category = new MenuCategory();
        category.setId(UUID.randomUUID());
        item.setCategory(category);
        item.setName("Cheeseburger");
        item.setPrice(new BigDecimal("12.50"));

        assertThat(item.isAvailable()).isTrue();
        assertThat(item.isOutOfStock()).isFalse();
        assertThat(item.getPrice()).isEqualByComparingTo(new BigDecimal("12.50"));
    }

    @Test
    void menuItemCanBeMarkedOutOfStock() {
        MenuItem item = new MenuItem();
        item.setAvailable(true);
        item.setOutOfStock(false);

        item.setOutOfStock(true);
        assertThat(item.isOutOfStock()).isTrue();
    }

    @Test
    void menuItemAvailabilityCanBeToggled() {
        MenuItem item = new MenuItem();
        item.setAvailable(true);

        item.setAvailable(false);
        assertThat(item.isAvailable()).isFalse();

        item.setAvailable(true);
        assertThat(item.isAvailable()).isTrue();
    }

    @Test
    void menuCategoryDefaultsToAvailable() {
        MenuCategory category = new MenuCategory();
        category.setId(UUID.randomUUID());
        category.setRestaurantId(UUID.randomUUID());
        category.setName("Burgers");
        category.setSortOrder(1);

        assertThat(category.isAvailable()).isTrue();
        assertThat(category.getName()).isEqualTo("Burgers");
        assertThat(category.getSortOrder()).isEqualTo(1);
    }
}
