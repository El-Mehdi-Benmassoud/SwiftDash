package com.swiftdash.dispatch;

import com.swiftdash.dispatch.entity.Driver;
import com.swiftdash.dispatch.entity.DriverLocation;
import com.swiftdash.dispatch.entity.Dispatch;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

class DispatchLocationServiceApplicationTests {

    @Test
    void dispatchLocationServiceApplicationClassExists() {
        assertThat(com.swiftdash.dispatch.DispatchLocationServiceApplication.class).isNotNull();
    }

    @Test
    void driverDefaultsToOffline() {
        Driver driver = new Driver();
        driver.setId(UUID.randomUUID());
        driver.setUserId(UUID.randomUUID());

        assertThat(driver.getStatus()).isEqualTo(Driver.DriverStatus.OFFLINE);
    }

    @Test
    void driverStatusValuesCoverLifecycle() {
        assertThat(Driver.DriverStatus.values())
            .containsExactly(
                Driver.DriverStatus.ONLINE,
                Driver.DriverStatus.OFFLINE,
                Driver.DriverStatus.BUSY,
                Driver.DriverStatus.ON_TRIP
            );
    }

    @Test
    void dispatchOfferStatusValuesCoverLifecycle() {
        assertThat(Dispatch.OfferStatus.values())
            .containsExactly(
                Dispatch.OfferStatus.PENDING,
                Dispatch.OfferStatus.ACCEPTED,
                Dispatch.OfferStatus.REJECTED,
                Dispatch.OfferStatus.EXPIRED
            );
    }

    @Test
    void driverLocationRequiresCoordinates() {
        DriverLocation loc = new DriverLocation();
        loc.setId(UUID.randomUUID());
        loc.setDriverId(UUID.randomUUID());
        loc.setLatitude(40.7128);
        loc.setLongitude(-74.0060);

        assertThat(loc.getLatitude()).isEqualTo(40.7128);
        assertThat(loc.getLongitude()).isEqualTo(-74.0060);
    }
}
