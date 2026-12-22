package com.swiftdash.restaurant.controller;

import com.swiftdash.restaurant.dto.AvailabilityRequest;
import com.swiftdash.restaurant.dto.RestaurantDto;
import com.swiftdash.restaurant.entity.Restaurant;
import com.swiftdash.restaurant.service.RestaurantService;
import com.swiftdash.shared.exception.BadRequestException;
import com.swiftdash.shared.exception.ConflictException;
import com.swiftdash.shared.exception.NotFoundException;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/restaurants")
public class RestaurantController {

    private final RestaurantService restaurantService;

    public RestaurantController(RestaurantService restaurantService) {
        this.restaurantService = restaurantService;
    }

    @GetMapping
    public ResponseEntity<List<RestaurantDto>> listRestaurants(
            @RequestParam(required = false) String cuisine,
            @RequestParam(required = false) Boolean isOnline,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(restaurantService.listRestaurants(cuisine, isOnline, page, size));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN') or hasRole('MERCHANT')")
    public ResponseEntity<RestaurantDto> createRestaurant(@Valid @RequestBody RestaurantDto request) {
        if (request.getOwnerUserId() == null) {
            throw new BadRequestException("OWNER_REQUIRED", "ownerUserId is required");
        }
        return ResponseEntity.status(HttpStatus.CREATED).body(restaurantService.createRestaurant(request));
    }

    @GetMapping("/{restaurantId}")
    public ResponseEntity<RestaurantDto> getRestaurant(@PathVariable UUID restaurantId) {
        return ResponseEntity.ok(restaurantService.getRestaurant(restaurantId));
    }

    @PatchMapping("/{restaurantId}")
    @PreAuthorize("hasRole('ADMIN') or (hasRole('MERCHANT') and @restaurantService.isOwner(#restaurantId, authentication))")
    public ResponseEntity<RestaurantDto> updateRestaurant(
            @PathVariable UUID restaurantId,
            @Valid @RequestBody RestaurantDto request) {
        return ResponseEntity.ok(restaurantService.updateRestaurant(restaurantId, request));
    }

    @DeleteMapping("/{restaurantId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteRestaurant(@PathVariable UUID restaurantId) {
        restaurantService.deleteRestaurant(restaurantId);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{restaurantId}/availability")
    @PreAuthorize("hasRole('ADMIN') or (hasRole('MERCHANT') and @restaurantService.isOwner(#restaurantId, authentication))")
    public ResponseEntity<RestaurantDto> setAvailability(
            @PathVariable UUID restaurantId,
            @Valid @RequestBody AvailabilityRequest request) {
        return ResponseEntity.ok(restaurantService.setAvailability(restaurantId, request.isOnline()));
    }
}
