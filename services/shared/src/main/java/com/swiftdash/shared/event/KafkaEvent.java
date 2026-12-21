package com.swiftdash.shared.event;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.UUID;

/**
 * Base Kafka event envelope (matches AsyncAPI event schemas). Every domain
 * event produced to Kafka embeds {@code eventId} (idempotency key, 24h dedup),
 * {@code traceId} and {@code sagaId} for distributed tracing, plus
 * {@code schemaVersion} and {@code occurredAt}.
 *
 * @param <T> the concrete event payload type
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class KafkaEvent<T> {
    private String eventId = UUID.randomUUID().toString();
    private String traceId;
    private String sagaId;
    private String schemaVersion = "1.0";
    private Instant occurredAt = Instant.now();
    private String type;
    private T payload;
}
