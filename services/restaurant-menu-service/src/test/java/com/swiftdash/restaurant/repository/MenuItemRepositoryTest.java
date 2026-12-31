package com.swiftdash.restaurant.repository;

import com.swiftdash.restaurant.entity.MenuCategory;
import com.swiftdash.restaurant.entity.MenuItem;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.flyway.FlywayAutoConfiguration;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.boot.test.autoconfigure.orm.jpa.TestEntityManager;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

@DataJpaTest(excludeAutoConfiguration = FlywayAutoConfiguration.class)
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
@ActiveProfiles("test")
class MenuItemRepositoryTest {

    @Autowired
    private MenuItemRepository menuItemRepository;

    @Autowired
    private TestEntityManager entityManager;

    @Test
    void findByRestaurantId_returnsMenuItems() {
        // Given
        UUID restaurantId = UUID.randomUUID();

        MenuCategory category = new MenuCategory();
        category.setRestaurantId(restaurantId);
        category.setName("Appetizers");
        category.setAvailable(true);
        category.setSortOrder(1);
        entityManager.persistAndFlush(category);

        MenuItem item1 = new MenuItem();
        item1.setCategory(category);
        item1.setName("Item 1");
        item1.setPrice(new BigDecimal("10.00"));
        item1.setAvailable(true);
        item1.setOutOfStock(false);
        item1.setSortOrder(1);
        entityManager.persistAndFlush(item1);

        MenuItem item2 = new MenuItem();
        item2.setCategory(category);
        item2.setName("Item 2");
        item2.setPrice(new BigDecimal("20.00"));
        item2.setAvailable(true);
        item2.setOutOfStock(false);
        item2.setSortOrder(2);
        entityManager.persistAndFlush(item2);

        // When
        List<MenuItem> items = menuItemRepository.findAllByRestaurantId(category.getRestaurantId());

        // Then
        assertThat(items).hasSize(2);
        assertThat(items).extracting(MenuItem::getName).containsExactlyInAnyOrder("Item 1", "Item 2");
    }

    @Test
    void findByRestaurantIdAndIsAvailableTrue_returnsOnlyAvailableItems() {
        // Given
        UUID restaurantId = UUID.randomUUID();

        MenuCategory category = new MenuCategory();
        category.setRestaurantId(restaurantId);
        category.setName("Appetizers");
        category.setAvailable(true);
        category.setSortOrder(1);
        entityManager.persistAndFlush(category);

        MenuItem availableItem = new MenuItem();
        availableItem.setCategory(category);
        availableItem.setName("Available Item");
        availableItem.setPrice(new BigDecimal("10.00"));
        availableItem.setAvailable(true);
        availableItem.setOutOfStock(false);
        availableItem.setSortOrder(1);
        entityManager.persistAndFlush(availableItem);

        MenuItem unavailableItem = new MenuItem();
        unavailableItem.setCategory(category);
        unavailableItem.setName("Unavailable Item");
        unavailableItem.setPrice(new BigDecimal("20.00"));
        unavailableItem.setAvailable(false);
        unavailableItem.setOutOfStock(false);
        unavailableItem.setSortOrder(2);
        entityManager.persistAndFlush(unavailableItem);

        // When
        List<MenuItem> items = menuItemRepository.findAllByRestaurantIdAndIsAvailableTrue(restaurantId);

        // Then
        assertThat(items).hasSize(1);
        assertThat(items.get(0).getName()).isEqualTo("Available Item");
    }

    @Test
    void findByRestaurantId_paged_returnsPagedResults() {
        // Given
        UUID restaurantId = UUID.randomUUID();

        MenuCategory category = new MenuCategory();
        category.setRestaurantId(restaurantId);
        category.setName("Appetizers");
        category.setAvailable(true);
        category.setSortOrder(1);
        entityManager.persistAndFlush(category);

        for (int i = 1; i <= 5; i++) {
            MenuItem item = new MenuItem();
            item.setCategory(category);
            item.setName("Item " + i);
            item.setPrice(new BigDecimal("10.00"));
            item.setAvailable(true);
            item.setOutOfStock(false);
            item.setSortOrder(i);
            entityManager.persistAndFlush(item);
        }

        // When
        Page<MenuItem> page = menuItemRepository.findAllByRestaurantId(restaurantId, PageRequest.of(0, 2));

        // Then
        assertThat(page.getTotalElements()).isEqualTo(5);
        assertThat(page.getTotalPages()).isEqualTo(3);
        assertThat(page.getContent()).hasSize(2);
    }
}