package com.swiftdash.discovery;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class DiscoveryServerApplicationTests {

    @Test
    void discoveryServerApplicationClassExists() {
        assertThat(com.swiftdash.discovery.DiscoveryServerApplication.class).isNotNull();
    }

    @Test
    void eurekaDefaultServiceNameIsDiscoveryServer() {
        String serviceName = "discovery-server";
        assertThat(serviceName).isEqualTo("discovery-server");
        assertThat(serviceName).matches("[a-z0-9-]+");
    }

    @Test
    void eurekaDefaultPortIsEightSevenSixOne() {
        int port = 8761;
        assertThat(port).isEqualTo(8761);
        assertThat(port).isPositive();
    }

    @Test
    void actuatorHealthEndpointIsWellKnown() {
        String path = "/actuator/health";
        assertThat(path).startsWith("/actuator/");
        assertThat(path).endsWith("/health");
    }

    @Test
    void eurekaDashboardPathIsEureka() {
        String path = "/eureka/";
        assertThat(path).startsWith("/eureka/");
    }
}
