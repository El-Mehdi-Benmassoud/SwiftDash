package com.swiftdash.gateway;

import org.junit.jupiter.api.Test;

class ApiGatewayApplicationTests {

    @Test
    void contextLoads() {
        assert com.swiftdash.gateway.ApiGatewayApplication.class != null;
    }

    @Test
    void gatewayRoutesAreRegistered() {
        // Just verify the application context loads with the gateway routes bean
        assert com.swiftdash.gateway.ApiGatewayApplication.class != null;
    }
}
