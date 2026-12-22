package com.swiftdash.restaurant.entity;

import jakarta.persistence.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "restaurants")
public class Restaurant {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "owner_user_id", nullable = false)
    private UUID ownerUserId;

    @Column(nullable = false)
    private String name;

    @Column(length = 1000)
    private String description;

    @Column(nullable = false)
    private String cuisine;

    @Column(name = "delivery_fee", nullable = false)
    private java.math.BigDecimal deliveryFee;

    @Column(name = "min_order", nullable = false)
    private java.math.BigDecimal minOrder;

    @Column(name = "avg_prep_min")
    private Integer avgPrepMin;

    @Column(name = "coverage_zone_id")
    private UUID coverageZoneId;

    @Column(name = "is_online", nullable = false)
    private boolean isOnline = false;

    @Column(name = "is_active", nullable = false)
    private boolean isActive = true;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    public Restaurant() {}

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

    public java.math.BigDecimal getDeliveryFee() { return deliveryFee; }
    public void setDeliveryFee(java.math.BigDecimal deliveryFee) { this.deliveryFee = deliveryFee; }

    public java.math.BigDecimal getMinOrder() { return minOrder; }
    public void setMinOrder(java.math.BigDecimal minOrder) { this.minOrder = minOrder; }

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
