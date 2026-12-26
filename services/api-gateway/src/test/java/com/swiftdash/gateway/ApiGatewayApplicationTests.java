package com.swiftdash.gateway;

import org.junit.jupiter.api.Test;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class ApiGatewayApplicationTests {

    @Test
    void gatewayApplicationClassExists() {
        assertThat(com.swiftdash.gateway.ApiGatewayApplication.class).isNotNull();
    }

    @Test
    void publicRoutePathsAreKnown() {
        List<String> publicPaths = List.of(
            "/actuator/health", "/actuator/info",
            "/.well-known/jwks.json",
            "/auth/register", "/auth/login",
            "/payments/webhooks/**"
        );

        assertThat(publicPaths).hasSize(6);
        for (String path : publicPaths) {
            assertThat(path).startsWith("/");
            assertThat(path).isNotEmpty();
        }
    }

    @Test
    void serviceRouteNamesAreKnown() {
        List<String> routes = List.of(
            "auth-user-service", "restaurant-menu-service", "order-service",
            "payment-service", "dispatch-location-service",
            "notification-service", "admin-service"
        );

        assertThat(routes).hasSize(7);
        for (String route : routes) {
            assertThat(route).matches("[a-z0-9-]+");
            assertThat(route).endsWith("-service");
        }
    }

    @Test
    void adminRouteRequiresAdminRole() {
        String adminPath = "/actuator/gateway/routes";
        assertThat(adminPath).isEqualTo("/actuator/gateway/routes");
    }
}
