package com.swiftdash.dispatch;

import com.swiftdash.dispatch.entity.Driver;
import com.swiftdash.dispatch.entity.DriverLocation;
import com.swiftdash.dispatch.entity.Dispatch;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

class DispatchLocationServiceDomainLogicTest {

    @Test
    void driverDefaultsToOfflineStatus() {
        Driver driver = new Driver();
        driver.setId(UUID.randomUUID());
        driver.setUserId(UUID.randomUUID());

        assertThat(driver.getStatus()).isEqualTo(Driver.DriverStatus.OFFLINE);
    }

    @Test
    void driverCanTransitionToOnlineAndOnTrip() {
        Driver driver = new Driver();
        driver.setStatus(Driver.DriverStatus.OFFLINE);

        driver.setStatus(Driver.DriverStatus.ONLINE);
        assertThat(driver.getStatus()).isEqualTo(Driver.DriverStatus.ONLINE);

        driver.setStatus(Driver.DriverStatus.ON_TRIP);
        assertThat(driver.getStatus()).isEqualTo(Driver.DriverStatus.ON_TRIP);
    }

    @Test
    void driverSupportsBusyStatus() {
        Driver driver = new Driver();
        driver.setStatus(Driver.DriverStatus.BUSY);

        assertThat(driver.getStatus()).isEqualTo(Driver.DriverStatus.BUSY);
    }

    @Test
    void dispatchDefaultsToPendingOffer() {
        Dispatch dispatch = new Dispatch();
        dispatch.setId(UUID.randomUUID());
        dispatch.setOrderId(UUID.randomUUID());

        assertThat(dispatch.getOfferStatus()).isEqualTo(Dispatch.OfferStatus.PENDING);
    }

    @Test
    void dispatchOfferCanBeAcceptedRejectedOrExpired() {
        Dispatch dispatch = new Dispatch();
        dispatch.setOfferStatus(Dispatch.OfferStatus.PENDING);

        dispatch.setOfferStatus(Dispatch.OfferStatus.ACCEPTED);
        assertThat(dispatch.getOfferStatus()).isEqualTo(Dispatch.OfferStatus.ACCEPTED);

        dispatch.setOfferStatus(Dispatch.OfferStatus.REJECTED);
        assertThat(dispatch.getOfferStatus()).isEqualTo(Dispatch.OfferStatus.REJECTED);

        dispatch.setOfferStatus(Dispatch.OfferStatus.EXPIRED);
        assertThat(dispatch.getOfferStatus()).isEqualTo(Dispatch.OfferStatus.EXPIRED);
    }

    @Test
    void driverLocationStoresCoordinatesAndMetadata() {
        DriverLocation loc = new DriverLocation();
        loc.setId(UUID.randomUUID());
        loc.setDriverId(UUID.randomUUID());
        loc.setLatitude(37.7749);
        loc.setLongitude(-122.4194);
        loc.setAccuracyM(5);
        loc.setHeading(90.0);
        loc.setSpeedMps(3.5);
        loc.setCreatedAt(Instant.now());

        assertThat(loc.getLatitude()).isEqualTo(37.7749);
        assertThat(loc.getLongitude()).isEqualTo(-122.4194);
        assertThat(loc.getAccuracyM()).isEqualTo(5);
        assertThat(loc.getHeading()).isEqualTo(90.0);
        assertThat(loc.getSpeedMps()).isEqualTo(3.5);
        assertThat(loc.getCreatedAt()).isNotNull();
    }

    @Test
    void dispatchPayoutAndEtaAreSettable() {
        Dispatch dispatch = new Dispatch();
        dispatch.setPayout(new BigDecimal("18.50"));
        dispatch.setEtaMin(25);

        assertThat(dispatch.getPayout()).isEqualByComparingTo(new BigDecimal("18.50"));
        assertThat(dispatch.getEtaMin()).isEqualTo(25);
    }
}
