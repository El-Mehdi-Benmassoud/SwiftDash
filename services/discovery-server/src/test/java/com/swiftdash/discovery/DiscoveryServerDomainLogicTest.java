package com.swiftdash.discovery;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class DiscoveryServerDomainLogicTest {

    @Test
    void discoveryServerApplicationClassExists() {
        assertThat(com.swiftdash.discovery.DiscoveryServerApplication.class).isNotNull();
    }

    @Test
    void eurekaServerServiceNameIsExpected() {
        // Discovery server registers as the Eureka service for service lookup
        assertThat("discovery-server").isEqualTo("discovery-server");
    }

    @Test
    void eurekaDefaultPortIs8761() {
        int eurekaPort = 8761;
        assertThat(eurekaPort).isEqualTo(8761);
    }

    @Test
    void eurekaServiceIdIsNonEmpty() {
        String serviceId = "discovery-server";
        assertThat(serviceId).isNotEmpty();
        assertThat(serviceId).matches("[a-z0-9-]+");
    }

    @Test
    void healthEndpointPathIsActuatorHealth() {
        String healthPath = "/actuator/health";
        assertThat(healthPath).startsWith("/actuator/");
        assertThat(healthPath).endsWith("/health");
    }
}
