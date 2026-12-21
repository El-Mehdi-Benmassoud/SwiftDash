package com.swiftdash.shared.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * Standard paginated envelope (matches OpenAPI PaginatedOrders/PaginatedOffers/
 * PaginatedZones/PaginatedPromotions/PaginatedMenuItems/PaginatedRestaurants).
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class PaginatedResponse<T> {
    private List<T> content;
    private long total;
    private int page;
    private int size;

    public static <T> PaginatedResponse<T> of(List<T> content, long total, int page, int size) {
        return new PaginatedResponse<>(content, total, page, size);
    }
}
