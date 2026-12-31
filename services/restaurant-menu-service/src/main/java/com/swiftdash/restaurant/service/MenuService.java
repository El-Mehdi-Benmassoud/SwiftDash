package com.swiftdash.restaurant.service;

import com.swiftdash.restaurant.dto.MenuCategoryDto;
import com.swiftdash.restaurant.dto.MenuCategoryCreateRequest;
import com.swiftdash.restaurant.dto.MenuCategoryUpdateRequest;
import com.swiftdash.restaurant.dto.MenuItemDto;
import com.swiftdash.restaurant.dto.MenuItemCreateRequest;
import com.swiftdash.restaurant.dto.MenuItemUpdateRequest;
import com.swiftdash.restaurant.dto.AvailabilityRequest;
import com.swiftdash.restaurant.entity.MenuCategory;
import com.swiftdash.restaurant.entity.MenuItem;
import com.swiftdash.restaurant.entity.Restaurant;
import com.swiftdash.restaurant.repository.MenuCategoryRepository;
import com.swiftdash.restaurant.repository.MenuItemRepository;
import com.swiftdash.restaurant.repository.RestaurantRepository;
import com.swiftdash.shared.exception.BadRequestException;
import com.swiftdash.shared.exception.NotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class MenuService {

    private final MenuCategoryRepository categoryRepository;
    private final MenuItemRepository itemRepository;
    private final RestaurantRepository restaurantRepository;

    // Categories
    public List<MenuCategoryDto> listCategories(UUID restaurantId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<MenuCategory> categories = categoryRepository.findByRestaurantIdAndIsAvailableTrueOrderBySortOrderAsc(restaurantId, PageRequest.of(page, size));
        return categories.stream().map(this::toCategoryDto).collect(Collectors.toList());
    }

    @Transactional
    public MenuCategoryDto createCategory(MenuCategoryCreateRequest request) {
        Restaurant restaurant = restaurantRepository.findById(request.getRestaurantId())
            .orElseThrow(() -> new com.swiftdash.shared.exception.NotFoundException("RESTAURANT_NOT_FOUND", "Restaurant not found"));

        MenuCategory category = new MenuCategory();
        category.setRestaurantId(request.getRestaurantId());
        category.setName(request.getName());
        category.setDescription(request.getDescription());
        category.setSortOrder(request.getSortOrder() != null ? request.getSortOrder() : 0);
        category.setAvailable(true);

        return toCategoryDto(categoryRepository.save(category));
    }

    public MenuCategoryDto getCategory(UUID categoryId) {
        return categoryRepository.findById(categoryId)
            .map(this::toCategoryDto)
            .orElseThrow(() -> new com.swiftdash.shared.exception.NotFoundException("CATEGORY_NOT_FOUND", "Category not found"));
    }

    @Transactional
    public MenuCategoryDto updateCategory(UUID categoryId, MenuCategoryUpdateRequest request) {
        MenuCategory category = categoryRepository.findById(categoryId)
            .orElseThrow(() -> new com.swiftdash.shared.exception.NotFoundException("CATEGORY_NOT_FOUND", "Category not found"));

        if (request.getName() != null) category.setName(request.getName());
        if (request.getDescription() != null) category.setDescription(request.getDescription());
        if (request.getSortOrder() != null) category.setSortOrder(request.getSortOrder());

        return toCategoryDto(categoryRepository.save(category));
    }

    @Transactional
    public void deleteCategory(UUID categoryId) {
        MenuCategory category = categoryRepository.findById(categoryId)
            .orElseThrow(() -> new com.swiftdash.shared.exception.NotFoundException("CATEGORY_NOT_FOUND", "Category not found"));
        category.setAvailable(false);
        categoryRepository.save(category);
    }

    public boolean isCategoryOwner(UUID categoryId, org.springframework.security.core.Authentication authentication) {
        if (authentication == null) return false;
        String userIdStr = authentication.getName();
        try {
            UUID userId = UUID.fromString(userIdStr);
            return categoryRepository.findById(categoryId)
                .flatMap(c -> restaurantRepository.findById(c.getRestaurantId()))
                .map(r -> r.getOwnerUserId().equals(userId))
                .orElse(false);
        } catch (IllegalArgumentException e) {
            return false;
        }
    }

    // Items
    public List<com.swiftdash.restaurant.dto.MenuItemDto> listItems(UUID restaurantId, UUID categoryId, Boolean availableOnly, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);

        if (categoryId != null) {
            return itemRepository.findByCategoryIdAndIsAvailableTrueOrderBySortOrderAsc(categoryId, PageRequest.of(page, size))
                .stream().map(this::toItemDto).collect(Collectors.toList());
        } else if (restaurantId != null) {
            Page<MenuItem> items = availableOnly
                ? itemRepository.findAllByRestaurantIdAndIsAvailableTrue(restaurantId, PageRequest.of(page, size))
                : itemRepository.findAllByRestaurantId(restaurantId, PageRequest.of(page, size));
            return items.stream().map(this::toItemDto).collect(Collectors.toList());
        }
        return List.of();
    }

    @Transactional
    public com.swiftdash.restaurant.dto.MenuItemDto createItem(com.swiftdash.restaurant.dto.MenuItemCreateRequest request) {
        MenuCategory category = categoryRepository.findById(request.getCategoryId())
            .orElseThrow(() -> new com.swiftdash.shared.exception.NotFoundException("CATEGORY_NOT_FOUND", "Category not found"));

        com.swiftdash.restaurant.entity.MenuItem item = new com.swiftdash.restaurant.entity.MenuItem();
        item.setCategory(category);
        item.setName(request.getName());
        item.setDescription(request.getDescription());
        item.setPrice(request.getPrice());
        item.setImageUrl(request.getImageUrl());
        item.setSortOrder(request.getSortOrder() != null ? request.getSortOrder() : 0);
        item.setAvailable(true);
        item.setOutOfStock(false);

        return toItemDto(itemRepository.save(item));
    }

    public com.swiftdash.restaurant.dto.MenuItemDto getItem(UUID itemId) {
        return itemRepository.findById(itemId)
            .map(this::toItemDto)
            .orElseThrow(() -> new com.swiftdash.shared.exception.NotFoundException("ITEM_NOT_FOUND", "Item not found"));
    }

    @Transactional
    public com.swiftdash.restaurant.dto.MenuItemDto updateItem(UUID itemId, com.swiftdash.restaurant.dto.MenuItemUpdateRequest request) {
        com.swiftdash.restaurant.entity.MenuItem item = itemRepository.findById(itemId)
            .orElseThrow(() -> new com.swiftdash.shared.exception.NotFoundException("ITEM_NOT_FOUND", "Item not found"));

        if (request.getName() != null) item.setName(request.getName());
        if (request.getDescription() != null) item.setDescription(request.getDescription());
        if (request.getPrice() != null) item.setPrice(request.getPrice());
        if (request.getImageUrl() != null) item.setImageUrl(request.getImageUrl());
        if (request.getSortOrder() != null) item.setSortOrder(request.getSortOrder());

        return toItemDto(itemRepository.save(item));
    }

    @Transactional
    public void deleteItem(UUID itemId) {
        com.swiftdash.restaurant.entity.MenuItem item = itemRepository.findById(itemId)
            .orElseThrow(() -> new com.swiftdash.shared.exception.NotFoundException("ITEM_NOT_FOUND", "Item not found"));
        item.setAvailable(false);
        itemRepository.save(item);
    }

    @Transactional
    public com.swiftdash.restaurant.dto.MenuItemDto setItemAvailability(UUID itemId, boolean isAvailable) {
        com.swiftdash.restaurant.entity.MenuItem item = itemRepository.findById(itemId)
            .orElseThrow(() -> new com.swiftdash.shared.exception.NotFoundException("ITEM_NOT_FOUND", "Item not found"));
        item.setAvailable(isAvailable);
        item.setOutOfStock(!isAvailable);
        return toItemDto(itemRepository.save(item));
    }

    public boolean isItemOwner(UUID itemId, org.springframework.security.core.Authentication authentication) {
        if (authentication == null) return false;
        String userIdStr = authentication.getName();
        try {
            UUID userId = UUID.fromString(userIdStr);
            return itemRepository.findById(itemId)
                .flatMap(i -> categoryRepository.findById(i.getCategory().getId()))
                .flatMap(c -> restaurantRepository.findById(c.getRestaurantId()))
                .map(r -> r.getOwnerUserId().equals(userId))
                .orElse(false);
        } catch (IllegalArgumentException e) {
            return false;
        }
    }

    private MenuCategoryDto toCategoryDto(com.swiftdash.restaurant.entity.MenuCategory c) {
        MenuCategoryDto dto = new MenuCategoryDto();
        dto.setId(c.getId());
        dto.setRestaurantId(c.getRestaurantId());
        dto.setName(c.getName());
        dto.setDescription(c.getDescription());
        dto.setSortOrder(c.getSortOrder());
        dto.setAvailable(c.isAvailable());
        dto.setCreatedAt(c.getCreatedAt());
        dto.setUpdatedAt(c.getUpdatedAt());
        return dto;
    }

    private com.swiftdash.restaurant.dto.MenuItemDto toItemDto(com.swiftdash.restaurant.entity.MenuItem i) {
        com.swiftdash.restaurant.dto.MenuItemDto dto = new com.swiftdash.restaurant.dto.MenuItemDto();
        dto.setId(i.getId());
        dto.setCategoryId(i.getCategory().getId());
        dto.setCategoryName(i.getCategory().getName());
        dto.setName(i.getName());
        dto.setDescription(i.getDescription());
        dto.setPrice(i.getPrice());
        dto.setAvailable(i.isAvailable());
        dto.setOutOfStock(i.isOutOfStock());
        dto.setImageUrl(i.getImageUrl());
        dto.setSortOrder(i.getSortOrder());
        dto.setCreatedAt(i.getCreatedAt());
        dto.setUpdatedAt(i.getUpdatedAt());
        return dto;
    }
}
