package com.swiftdash.restaurant.service;

import com.swiftdash.restaurant.dto.RestaurantDto;
import com.swiftdash.restaurant.dto.AvailabilityRequest;
import com.swiftdash.restaurant.entity.Restaurant;
import com.swiftdash.restaurant.repository.RestaurantRepository;
import com.swiftdash.shared.exception.BadRequestException;
import com.swiftdash.shared.exception.ConflictException;
import com.swiftdash.shared.exception.NotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class RestaurantService {

    private final RestaurantRepository restaurantRepository;

    public List<RestaurantDto> listRestaurants(String cuisine, Boolean isOnline, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<Restaurant> restaurants;

        if (cuisine != null && isOnline != null) {
            restaurants = restaurantRepository.findByCuisineAndIsOnlineTrueAndIsActiveTrue(cuisine, isOnline, PageRequest.of(page, size));
        } else if (cuisine != null) {
            restaurants = restaurantRepository.findByCuisineAndIsActiveTrue(cuisine, PageRequest.of(page, size));
        } else if (isOnline != null) {
            restaurants = isOnline
                ? restaurantRepository.findByIsOnlineTrueAndIsActiveTrue(PageRequest.of(page, size))
                : restaurantRepository.findByIsOnlineFalseAndIsActiveTrue(PageRequest.of(page, size));
        } else {
            restaurants = restaurantRepository.findByIsActiveTrue(PageRequest.of(page, size));
        }

        return restaurants.stream().map(this::toDto).collect(Collectors.toList());
    }

    @Transactional
    public RestaurantDto createRestaurant(RestaurantDto request) {
        if (request.getOwnerUserId() == null) {
            throw new BadRequestException("OWNER_REQUIRED", "ownerUserId is required");
        }

        Restaurant restaurant = new Restaurant();
        restaurant.setOwnerUserId(request.getOwnerUserId());
        restaurant.setName(request.getName());
        restaurant.setDescription(request.getDescription());
        restaurant.setCuisine(request.getCuisine());
        restaurant.setDeliveryFee(request.getDeliveryFee() != null ? request.getDeliveryFee() : BigDecimal.ZERO);
        restaurant.setMinOrder(request.getMinOrder() != null ? request.getMinOrder() : BigDecimal.ZERO);
        restaurant.setAvgPrepMin(request.getAvgPrepMin());
        restaurant.setCoverageZoneId(request.getCoverageZoneId());
        restaurant.setOnline(false);
        restaurant.setActive(true);

        Restaurant saved = restaurantRepository.save(restaurant);
        return toDto(saved);
    }

    public RestaurantDto getRestaurant(UUID restaurantId) {
        return restaurantRepository.findByIdAndIsActiveTrue(restaurantId)
            .map(this::toDto)
            .orElseThrow(() -> new NotFoundException("RESTAURANT_NOT_FOUND", "Restaurant not found"));
    }

    @Transactional
    public RestaurantDto updateRestaurant(UUID restaurantId, RestaurantDto request) {
        Restaurant restaurant = restaurantRepository.findByIdAndIsActiveTrue(restaurantId)
            .orElseThrow(() -> new NotFoundException("RESTAURANT_NOT_FOUND", "Restaurant not found"));

        if (request.getName() != null) restaurant.setName(request.getName());
        if (request.getDescription() != null) restaurant.setDescription(request.getDescription());
        if (request.getCuisine() != null) restaurant.setCuisine(request.getCuisine());
        if (request.getDeliveryFee() != null) restaurant.setDeliveryFee(request.getDeliveryFee());
        if (request.getMinOrder() != null) restaurant.setMinOrder(request.getMinOrder());
        if (request.getAvgPrepMin() != null) restaurant.setAvgPrepMin(request.getAvgPrepMin());
        if (request.getCoverageZoneId() != null) restaurant.setCoverageZoneId(request.getCoverageZoneId());

        return toDto(restaurantRepository.save(restaurant));
    }

    @Transactional
    public void deleteRestaurant(UUID restaurantId) {
        Restaurant restaurant = restaurantRepository.findByIdAndIsActiveTrue(restaurantId)
            .orElseThrow(() -> new NotFoundException("RESTAURANT_NOT_FOUND", "Restaurant not found"));
        restaurant.setActive(false);
        restaurant.setOnline(false);
        restaurantRepository.save(restaurant);
    }

    @Transactional
    public RestaurantDto setAvailability(UUID restaurantId, boolean isOnline) {
        Restaurant restaurant = restaurantRepository.findByIdAndIsActiveTrue(restaurantId)
            .orElseThrow(() -> new NotFoundException("RESTAURANT_NOT_FOUND", "Restaurant not found"));
        restaurant.setOnline(isOnline);
        return toDto(restaurantRepository.save(restaurant));
    }

    public boolean isOwner(UUID restaurantId, org.springframework.security.core.Authentication authentication) {
        if (authentication == null) return false;
        String userIdStr = authentication.getName();
        try {
            UUID userId = UUID.fromString(userIdStr);
            return restaurantRepository.findByIdAndIsActiveTrue(restaurantId)
                .map(r -> r.getOwnerUserId().equals(userId))
                .orElse(false);
        } catch (IllegalArgumentException e) {
            return false;
        }
    }

    private RestaurantDto toDto(Restaurant r) {
        RestaurantDto dto = new RestaurantDto();
        dto.setId(r.getId());
        dto.setOwnerUserId(r.getOwnerUserId());
        dto.setName(r.getName());
        dto.setDescription(r.getDescription());
        dto.setCuisine(r.getCuisine());
        dto.setDeliveryFee(r.getDeliveryFee());
        dto.setMinOrder(r.getMinOrder());
        dto.setAvgPrepMin(r.getAvgPrepMin());
        dto.setCoverageZoneId(r.getCoverageZoneId());
        dto.setOnline(r.isOnline());
        dto.setActive(r.isActive());
        dto.setCreatedAt(r.getCreatedAt());
        dto.setUpdatedAt(r.getUpdatedAt());
        return dto;
    }
}
