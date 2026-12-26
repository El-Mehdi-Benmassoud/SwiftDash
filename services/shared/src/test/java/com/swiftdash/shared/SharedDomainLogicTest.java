package com.swiftdash.shared;

import com.swiftdash.shared.dto.ErrorResponse;
import com.swiftdash.shared.dto.PaginatedResponse;
import com.swiftdash.shared.event.KafkaEvent;
import com.swiftdash.shared.exception.BadRequestException;
import com.swiftdash.shared.exception.ConflictException;
import com.swiftdash.shared.exception.NotFoundException;
import org.junit.jupiter.api.Test;

import java.time.Instant;
import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class SharedDomainLogicTest {

    @Test
    void errorResponseCarriesCodeMessageAndTimestamp() {
        ErrorResponse error = new ErrorResponse();
        error.setCode("VALIDATION_ERROR");
        error.setMessage("email is required");
        error.setTimestamp(Instant.now());

        assertThat(error.getCode()).isEqualTo("VALIDATION_ERROR");
        assertThat(error.getMessage()).isEqualTo("email is required");
        assertThat(error.getTimestamp()).isNotNull();
    }

    @Test
    void paginatedResponseHoldsPageMetadata() {
        PaginatedResponse<String> page = PaginatedResponse.of(List.of("a", "b", "c"), 100, 0, 20);

        assertThat(page.getContent()).hasSize(3).containsExactly("a", "b", "c");
        assertThat(page.getTotal()).isEqualTo(100);
        assertThat(page.getPage()).isEqualTo(0);
        assertThat(page.getSize()).isEqualTo(20);
    }

    @Test
    void kafkaEventHoldsIdTypeAndPayload() {
        KafkaEvent<Map<String, String>> event = new KafkaEvent<>();
        event.setEventId("evt-123");
        event.setType("order.created");
        event.setPayload(Map.of("orderId", "ord-1", "status", "CREATED"));
        event.setOccurredAt(Instant.now());

        assertThat(event.getEventId()).isEqualTo("evt-123");
        assertThat(event.getType()).isEqualTo("order.created");
        assertThat(event.getPayload()).containsEntry("orderId", "ord-1");
        assertThat(event.getOccurredAt()).isNotNull();
    }

    @Test
    void notFoundExceptionCarriesCodeAndMessage() {
        NotFoundException ex = new NotFoundException("ORDER_NOT_FOUND", "Order not found");

        assertThat(ex.getCode()).isEqualTo("ORDER_NOT_FOUND");
        assertThat(ex.getMessage()).isEqualTo("Order not found");
        assertThat(ex.getStatus()).isEqualTo(404);
        assertThatThrownBy(() -> { throw ex; }).isInstanceOf(NotFoundException.class);
    }

    @Test
    void badRequestExceptionCarriesCodeAndMessage() {
        BadRequestException ex = new BadRequestException("INVALID_STATUS", "Cannot transition");

        assertThat(ex.getCode()).isEqualTo("INVALID_STATUS");
        assertThat(ex.getMessage()).isEqualTo("Cannot transition");
        assertThat(ex.getStatus()).isEqualTo(400);
    }

    @Test
    void conflictExceptionCarriesCodeAndMessage() {
        ConflictException ex = new ConflictException("DUPLICATE_SLUG", "Slug already exists");

        assertThat(ex.getCode()).isEqualTo("DUPLICATE_SLUG");
        assertThat(ex.getMessage()).isEqualTo("Slug already exists");
        assertThat(ex.getStatus()).isEqualTo(409);
    }
}
