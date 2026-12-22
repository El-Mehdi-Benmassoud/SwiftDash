package com.swiftdash.restaurant.controller;

import com.swiftdash.restaurant.dto.MenuCategoryCreateRequest;
import com.swiftdash.restaurant.dto.MenuCategoryDto;
import com.swiftdash.restaurant.dto.MenuCategoryUpdateRequest;
import com.swiftdash.restaurant.dto.MenuItemCreateRequest;
import com.swiftdash.restaurant.dto.MenuItemDto;
import com.swiftdash.restaurant.dto.MenuItemUpdateRequest;
import com.swiftdash.restaurant.dto.AvailabilityRequest;
import com.swiftdash.restaurant.service.MenuService;
import com.swiftdash.shared.exception.BadRequestException;
import com.swiftdash.shared.exception.NotFoundException;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/menu")
public class MenuController {

    private final MenuService menuService;

    public MenuController(MenuService menuService) {
        this.menuService = menuService;
    }

    // Categories
    @GetMapping("/categories")
    public ResponseEntity<List<MenuCategoryDto>> listCategories(
            @RequestParam UUID restaurantId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(menuService.listCategories(restaurantId, page, size));
    }

    @PostMapping("/categories")
    @PreAuthorize("hasRole('ADMIN') or (hasRole('MERCHANT') and @menuService.isCategoryOwner(#request.restaurantId, authentication))")
    public ResponseEntity<MenuCategoryDto> createCategory(@Valid @RequestBody MenuCategoryCreateRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(menuService.createCategory(request));
    }

    @GetMapping("/categories/{categoryId}")
    public ResponseEntity<MenuCategoryDto> getCategory(@PathVariable UUID categoryId) {
        return ResponseEntity.ok(menuService.getCategory(categoryId));
    }

    @PatchMapping("/categories/{categoryId}")
    @PreAuthorize("hasRole('ADMIN') or (hasRole('MERCHANT') and @menuService.isCategoryOwner(#categoryId, authentication))")
    public ResponseEntity<MenuCategoryDto> updateCategory(
            @PathVariable UUID categoryId,
            @Valid @RequestBody MenuCategoryUpdateRequest request) {
        return ResponseEntity.ok(menuService.updateCategory(categoryId, request));
    }

    @DeleteMapping("/categories/{categoryId}")
    @PreAuthorize("hasRole('ADMIN') or (hasRole('MERCHANT') and @menuService.isCategoryOwner(#categoryId, authentication))")
    public ResponseEntity<Void> deleteCategory(@PathVariable UUID categoryId) {
        menuService.deleteCategory(categoryId);
        return ResponseEntity.noContent().build();
    }

    // Items
    @GetMapping("/items")
    public ResponseEntity<List<com.swiftdash.restaurant.dto.MenuItemDto>> listItems(
            @RequestParam(required = false) UUID restaurantId,
            @RequestParam(required = false) UUID categoryId,
            @RequestParam(required = false) Boolean availableOnly,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(menuService.listItems(restaurantId, categoryId, availableOnly, page, size));
    }

    @PostMapping("/items")
    @PreAuthorize("hasRole('ADMIN') or (hasRole('MERCHANT') and @menuService.isItemOwner(#request.categoryId, authentication))")
    public ResponseEntity<com.swiftdash.restaurant.dto.MenuItemDto> createItem(@Valid @RequestBody com.swiftdash.restaurant.dto.MenuItemCreateRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(menuService.createItem(request));
    }

    @GetMapping("/items/{itemId}")
    public ResponseEntity<com.swiftdash.restaurant.dto.MenuItemDto> getItem(@PathVariable UUID itemId) {
        return ResponseEntity.ok(menuService.getItem(itemId));
    }

    @PatchMapping("/items/{itemId}")
    @PreAuthorize("hasRole('ADMIN') or (hasRole('MERCHANT') and @menuService.isItemOwner(#itemId, authentication))")
    public ResponseEntity<com.swiftdash.restaurant.dto.MenuItemDto> updateItem(
            @PathVariable UUID itemId,
            @Valid @RequestBody com.swiftdash.restaurant.dto.MenuItemUpdateRequest request) {
        return ResponseEntity.ok(menuService.updateItem(itemId, request));
    }

    @DeleteMapping("/items/{itemId}")
    @PreAuthorize("hasRole('ADMIN') or (hasRole('MERCHANT') and @menuService.isItemOwner(#itemId, authentication))")
    public ResponseEntity<Void> deleteItem(@PathVariable UUID itemId) {
        menuService.deleteItem(itemId);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/items/{itemId}/availability")
    @PreAuthorize("hasRole('ADMIN') or (hasRole('MERCHANT') and @menuService.isItemOwner(#itemId, authentication))")
    public ResponseEntity<com.swiftdash.restaurant.dto.MenuItemDto> setItemAvailability(
            @PathVariable UUID itemId,
            @Valid @RequestBody com.swiftdash.restaurant.dto.AvailabilityRequest request) {
        return ResponseEntity.ok(menuService.setItemAvailability(itemId, request.isOnline()));
    }
}
