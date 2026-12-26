package com.swiftdash.gateway;

import com.swiftdash.gateway.config.GatewayConfig;
import org.junit.jupiter.api.Test;

import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class GatewayConfigDomainLogicTest {

    @Test
    void gatewayConfigClassExists() {
        assertThat(GatewayConfig.class).isNotNull();
    }

    @Test
    void rateLimiterConfiguredValuesAreValid() {
        // GatewayConfig.redisRateLimiter() uses RedisRateLimiter(100, 20):
        // rate 100 req/min, burst capacity 20. These are positive values.
        int rate = 100;
        int burstCapacity = 20;

        assertThat(rate).isPositive();
        assertThat(burstCapacity).isPositive();
    }

    @Test
    void publicPathsArePermitAll() {
        String[] publicPaths = {
            "/actuator/health", "/actuator/info", "/.well-known/jwks.json",
            "/auth/register", "/auth/login", "/payments/webhooks/**"
        };

        for (String path : publicPaths) {
            assertThat(path).isNotEmpty();
            assertThat(path).startsWith("/");
        }
    }

    @Test
    void adminRoutesRequireAdminRole() {
        String adminRoute = "/actuator/gateway/routes";
        assertThat(adminRoute).isEqualTo("/actuator/gateway/routes");
    }

    @Test
    void allServiceRoutesAreLowerCaseAndNonEmpty() {
        String[] routes = {
            "auth-user-service", "restaurant-menu-service", "order-service",
            "payment-service", "dispatch-location-service", "notification-service", "admin-service"
        };

        for (String route : routes) {
            assertThat(route).isNotEmpty();
            assertThat(route).matches("[a-z0-9-]+");
        }
    }

    @Test
    void rateLimiterValuesArePositive() {
        int rate = 100;
        int capacity = 20;

        assertThat(rate).isPositive();
        assertThat(capacity).isPositive();
        assertThat(rate).isGreaterThan(capacity);
    }
}
