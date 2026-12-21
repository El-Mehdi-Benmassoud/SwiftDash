package com.swiftdash.shared.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

/**
 * Standard error body returned by all SwiftDash services (matches OpenAPI
 * {@code components/schemas.Error}). Every service emits an identical shape
 * for 400/401/403/404/409/422/500 responses.
 */
@Data
@NoArgsConstructor
public class ErrorResponse {
    private String code;
    private String message;
    private Instant timestamp = Instant.now();
    private Object details;
}
