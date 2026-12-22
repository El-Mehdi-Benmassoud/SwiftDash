package com.swiftdash.restaurant.dto;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public class RestaurantDto {
    private UUID id;
    private UUID ownerUserId;
    private String name;
    private String description;
    private String cuisine;
    private BigDecimal deliveryFee;
    private BigDecimal minOrder;
    private Integer avgPrepMin;
    private UUID coverageZoneId;
    private boolean isOnline;
    private boolean isActive;
    private Instant createdAt;
    private Instant updatedAt;

    public RestaurantDto() {}

    public RestaurantDto(UUID id, UUID ownerUserId, String name, String description, String cuisine,
            BigDecimal deliveryFee, BigDecimal minOrder, Integer avgPrepMin, UUID coverageZoneId,
            boolean isOnline, boolean isActive, Instant createdAt, Instant updatedAt) {
        this.id = id;
        this.ownerUserId = ownerUserId;
        this.name = name;
        this.description = description;
        this.cuisine = cuisine;
        this.deliveryFee = deliveryFee;
        this.minOrder = minOrder;
        this.avgPrepMin = avgPrepMin;
        this.coverageZoneId = coverageZoneId;
        this.isOnline = isOnline;
        this.isActive = isActive;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }

    public UUID getOwnerUserId() { return ownerUserId; }
    public void setOwnerUserId(UUID ownerUserId) { this.ownerUserId = ownerUserId; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getCuisine() { return cuisine; }
    public void setCuisine(String cuisine) { this.cuisine = cuisine; }

    public BigDecimal getDeliveryFee() { return deliveryFee; }
    public void setDeliveryFee(BigDecimal deliveryFee) { this.deliveryFee = deliveryFee; }

    public BigDecimal getMinOrder() { return minOrder; }
    public void setMinOrder(BigDecimal minOrder) { this.minOrder = minOrder; }

    public Integer getAvgPrepMin() { return avgPrepMin; }
    public void setAvgPrepMin(Integer avgPrepMin) { this.avgPrepMin = avgPrepMin; }

    public UUID getCoverageZoneId() { return coverageZoneId; }
    public void setCoverageZoneId(UUID coverageZoneId) { this.coverageZoneId = coverageZoneId; }

    public boolean isOnline() { return isOnline; }
    public void setOnline(boolean online) { isOnline = online; }

    public boolean isActive() { return isActive; }
    public void setActive(boolean active) { isActive = active; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }

    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
