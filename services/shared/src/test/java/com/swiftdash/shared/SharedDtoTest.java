package com.swiftdash.shared;

import com.swiftdash.shared.dto.ErrorResponse;
import org.junit.jupiter.api.Test;

import java.time.Instant;

import static org.assertj.core.api.Assertions.assertThat;

class SharedDtoTest {

    @Test
    void errorResponseCarriesCodeAndMessage() {
        ErrorResponse error = new ErrorResponse();
        error.setCode("VALIDATION_ERROR");
        error.setMessage("email is required");
        error.setTimestamp(Instant.now());

        assertThat(error.getCode()).isEqualTo("VALIDATION_ERROR");
        assertThat(error.getMessage()).isEqualTo("email is required");
        assertThat(error.getTimestamp()).isNotNull();
    }

    @Test
    void errorResponseDefaultsAreSettable() {
        ErrorResponse error = new ErrorResponse();
        error.setCode("INTERNAL_ERROR");
        error.setMessage("unexpected error");
        error.setTimestamp(Instant.parse("2026-01-01T00:00:00Z"));

        assertThat(error.getCode()).isEqualTo("INTERNAL_ERROR");
        assertThat(error.getMessage()).isEqualTo("unexpected error");
        assertThat(error.getTimestamp()).isEqualTo(Instant.parse("2026-01-01T00:00:00Z"));
    }

    @Test
    void errorResponseDefaultsHaveTimestampAndNullCodeMessage() {
        ErrorResponse error = new ErrorResponse();

        assertThat(error.getCode()).isNull();
        assertThat(error.getMessage()).isNull();
        assertThat(error.getTimestamp()).isNotNull();
    }
}
