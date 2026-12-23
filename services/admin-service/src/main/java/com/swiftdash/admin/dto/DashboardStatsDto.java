package com.swiftdash.admin.dto;

import java.util.List;
import java.util.UUID;

public class DashboardStatsDto {
    private long activeOrders;
    private long driversOnline;
    private long merchantsOnline;
    private List<String> alerts;

    public DashboardStatsDto() {}

    public DashboardStatsDto(long activeOrders, long driversOnline, long merchantsOnline, List<String> alerts) {
        this.activeOrders = activeOrders;
        this.driversOnline = driversOnline;
        this.merchantsOnline = merchantsOnline;
        this.alerts = alerts;
    }

    public long getActiveOrders() { return activeOrders; }
    public void setActiveOrders(long activeOrders) { this.activeOrders = activeOrders; }

    public long getDriversOnline() { return driversOnline; }
    public void setDriversOnline(long driversOnline) { this.driversOnline = driversOnline; }

    public long getMerchantsOnline() { return merchantsOnline; }
    public void setMerchantsOnline(long merchantsOnline) { this.merchantsOnline = merchantsOnline; }

    public List<String> getAlerts() { return alerts; }
    public void setAlerts(List<String> alerts) { this.alerts = alerts; }
}