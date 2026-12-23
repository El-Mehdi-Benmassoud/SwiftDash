package com.swiftdash.admin.dto;

public class ThrottleRuleDto {
    private String role;
    private String path;
    private int rpm;
    private int burst;

    public ThrottleRuleDto() {}

    public ThrottleRuleDto(String role, String path, int rpm, int burst) {
        this.role = role;
        this.path = path;
        this.rpm = rpm;
        this.burst = burst;
    }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    public String getPath() { return path; }
    public void setPath(String path) { this.path = path; }

    public int getRpm() { return rpm; }
    public void setRpm(int rpm) { this.rpm = rpm; }

    public int getBurst() { return burst; }
    public void setBurst(int burst) { this.burst = burst; }
}