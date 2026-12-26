package com.swiftdash.restaurant;

import com.swiftdash.restaurant.dto.MenuCategoryDto;
import com.swiftdash.restaurant.dto.MenuItemDto;
import com.swiftdash.restaurant.dto.RestaurantDto;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

class RestaurantMenuServiceApplicationTests {

    @Test
    void restaurantMenuServiceApplicationClassExists() {
        assertThat(com.swiftdash.restaurant.RestaurantMenuServiceApplication.class).isNotNull();
    }

    @Test
    void restaurantDtoCarriesCoreFields() {
        RestaurantDto dto = new RestaurantDto();
        dto.setId(UUID.randomUUID());
        dto.setOwnerUserId(UUID.randomUUID());
        dto.setName("Taco Stand");
        dto.setCuisine("Mexican");
        dto.setDeliveryFee(new BigDecimal("2.99"));
        dto.setOnline(true);

        assertThat(dto.getName()).isEqualTo("Taco Stand");
        assertThat(dto.getCuisine()).isEqualTo("Mexican");
        assertThat(dto.getDeliveryFee()).isEqualByComparingTo(new BigDecimal("2.99"));
        assertThat(dto.isOnline()).isTrue();
    }

    @Test
    void menuItemDtoCarriesPriceAndCategory() {
        MenuItemDto dto = new MenuItemDto();
        dto.setId(UUID.randomUUID());
        dto.setCategoryId(UUID.randomUUID());
        dto.setName("Guacamole");
        dto.setPrice(new BigDecimal("4.50"));
        dto.setAvailable(true);

        assertThat(dto.getName()).isEqualTo("Guacamole");
        assertThat(dto.getPrice()).isEqualByComparingTo(new BigDecimal("4.50"));
        assertThat(dto.isAvailable()).isTrue();
    }

    @Test
    void menuCategoryDtoCarriesNameAndSort() {
        MenuCategoryDto dto = new MenuCategoryDto();
        dto.setId(UUID.randomUUID());
        dto.setRestaurantId(UUID.randomUUID());
        dto.setName("Salsas");
        dto.setSortOrder(2);

        assertThat(dto.getName()).isEqualTo("Salsas");
        assertThat(dto.getSortOrder()).isEqualTo(2);
    }

    @Test
    void availabilityRequestHoldsFlag() {
        com.swiftdash.restaurant.dto.AvailabilityRequest req =
            new com.swiftdash.restaurant.dto.AvailabilityRequest();
        req.setOnline(false);

        assertThat(req.isOnline()).isFalse();
    }
}
