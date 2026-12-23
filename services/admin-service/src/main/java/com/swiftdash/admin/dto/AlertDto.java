package com.swiftdash.admin.dto;

import java.util.UUID;

public class AlertDto {
    private String type;
    private UUID driverUserId;
    private UUID orderId;
    private String message;

    public AlertDto() {}

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public UUID getDriverUserId() { return driverUserId; }
    public void setDriverUserId(UUID driverUserId) { this.driverUserId = driverUserId; }

    public UUID getOrderId() { return orderId; }
    public void setOrderId(UUID orderId) { this.orderId = orderId; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
}