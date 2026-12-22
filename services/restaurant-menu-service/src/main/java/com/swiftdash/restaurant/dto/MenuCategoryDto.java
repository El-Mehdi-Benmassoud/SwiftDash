package com.swiftdash.restaurant.dto;

import java.time.Instant;
import java.util.UUID;

public class MenuCategoryDto {
    private UUID id;
    private UUID restaurantId;
    private String name;
    private String description;
    private Integer sortOrder;
    private boolean isAvailable;
    private Instant createdAt;
    private Instant updatedAt;

    public MenuCategoryDto() {}

    public MenuCategoryDto(UUID id, UUID restaurantId, String name, String description,
            Integer sortOrder, boolean isAvailable, Instant createdAt, Instant updatedAt) {
        this.id = id;
        this.restaurantId = restaurantId;
        this.name = name;
        this.description = description;
        this.sortOrder = sortOrder;
        this.isAvailable = isAvailable;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }

    public UUID getRestaurantId() { return restaurantId; }
    public void setRestaurantId(UUID restaurantId) { this.restaurantId = restaurantId; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public Integer getSortOrder() { return sortOrder; }
    public void setSortOrder(Integer sortOrder) { this.sortOrder = sortOrder; }

    public boolean isAvailable() { return isAvailable; }
    public void setAvailable(boolean available) { isAvailable = available; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }

    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
