package com.swiftdash.admin.dto;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public class ZoneDto {
    private UUID id;
    private String name;
    private String coveragePolygon;
    private BigDecimal baseDeliveryFee;
    private Boolean isActive;
    private Instant createdAt;
    private Instant updatedAt;

    public ZoneDto() {}

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getCoveragePolygon() { return coveragePolygon; }
    public void setCoveragePolygon(String coveragePolygon) { this.coveragePolygon = coveragePolygon; }

    public BigDecimal getBaseDeliveryFee() { return baseDeliveryFee; }
    public void setBaseDeliveryFee(BigDecimal baseDeliveryFee) { this.baseDeliveryFee = baseDeliveryFee; }

    public Boolean isActive() { return isActive; }
    public Boolean getIsActive() { return isActive; }
    public void setIsActive(Boolean active) { isActive = active; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }

    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}