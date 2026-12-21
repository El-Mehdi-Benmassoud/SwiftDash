package com.swiftdash.shared;

import com.swiftdash.shared.dto.ErrorResponse;
import com.swiftdash.shared.dto.PaginatedResponse;
import com.swiftdash.shared.event.KafkaEvent;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Shared DTO / event envelope sanity tests (T002).
 */
class SharedDtoTest {

    @Test
    void kafkaEventDefaults() {
        KafkaEvent<String> event = new KafkaEvent<>();
        event.setType("order.created");
        event.setPayload("order-1");
        assertThat(event.getEventId()).isNotBlank();
        assertThat(event.getSchemaVersion()).isEqualTo("1.0");
        assertThat(event.getOccurredAt()).isNotNull();
        assertThat(event.getType()).isEqualTo("order.created");
        assertThat(event.getPayload()).isEqualTo("order-1");
    }

    @Test
    void paginatedResponseOf() {
        PaginatedResponse<String> page = PaginatedResponse.of(List.of("a", "b"), 42, 0, 20);
        assertThat(page.getContent()).containsExactly("a", "b");
        assertThat(page.getTotal()).isEqualTo(42);
        assertThat(page.getPage()).isEqualTo(0);
        assertThat(page.getSize()).isEqualTo(20);
    }

    @Test
    void errorResponseShape() {
        ErrorResponse err = new ErrorResponse();
        err.setCode("NOT_FOUND");
        err.setMessage("order missing");
        assertThat(err.getCode()).isEqualTo("NOT_FOUND");
        assertThat(err.getMessage()).isEqualTo("order missing");
        assertThat(err.getTimestamp()).isNotNull();
    }
}
