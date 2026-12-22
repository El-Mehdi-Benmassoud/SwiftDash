package com.swiftdash.order.dto;

import java.util.UUID;

public class OrderStatusResponse {
    private UUID orderId;
    private String status;
    private String paymentStatus;
    private Integer etaMin;
    private String driverLocationUrl;

    public OrderStatusResponse() {}

    public OrderStatusResponse(UUID orderId, String status, String paymentStatus, Integer etaMin, String driverLocationUrl) {
        this.orderId = orderId;
        this.status = status;
        this.paymentStatus = paymentStatus;
        this.etaMin = etaMin;
        this.driverLocationUrl = driverLocationUrl;
    }

    public UUID getOrderId() { return orderId; }
    public void setOrderId(UUID orderId) { this.orderId = orderId; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getPaymentStatus() { return paymentStatus; }
    public void setPaymentStatus(String paymentStatus) { this.paymentStatus = paymentStatus; }

    public Integer getEtaMin() { return etaMin; }
    public void setEtaMin(Integer etaMin) { this.etaMin = etaMin; }

    public String getDriverLocationUrl() { return driverLocationUrl; }
    public void setDriverLocationUrl(String driverLocationUrl) { this.driverLocationUrl = driverLocationUrl; }
}