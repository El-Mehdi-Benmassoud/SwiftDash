package com.swiftdash.restaurant.dto;

import jakarta.validation.constraints.Size;

public class MenuCategoryUpdateRequest {
    @Size(max = 100)
    private String name;

    @Size(max = 1000)
    private String description;

    private Integer sortOrder;

    public MenuCategoryUpdateRequest() {}

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public Integer getSortOrder() { return sortOrder; }
    public void setSortOrder(Integer sortOrder) { this.sortOrder = sortOrder; }
}
