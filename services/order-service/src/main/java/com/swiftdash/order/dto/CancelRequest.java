package com.swiftdash.order.dto;

import jakarta.validation.constraints.NotBlank;

public class CancelRequest {
    @NotBlank
    private String cancelledBy; // customer, merchant, driver, system

    private String cancellationReason;

    public CancelRequest() {}

    public CancelRequest(String cancelledBy, String cancellationReason) {
        this.cancelledBy = cancelledBy;
        this.cancellationReason = cancellationReason;
    }

    public String getCancelledBy() { return cancelledBy; }
    public void setCancelledBy(String cancelledBy) { this.cancelledBy = cancelledBy; }

    public String getCancellationReason() { return cancellationReason; }
    public void setCancellationReason(String cancellationReason) { this.cancellationReason = cancellationReason; }
}