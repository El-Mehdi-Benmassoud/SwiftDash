package com.swiftdash.restaurant.dto;

public class AvailabilityRequest {
    private boolean isOnline;

    public AvailabilityRequest() {}

    public AvailabilityRequest(boolean isOnline) {
        this.isOnline = isOnline;
    }

    public boolean isOnline() { return isOnline; }
    public void setOnline(boolean online) { this.isOnline = online; }
}
