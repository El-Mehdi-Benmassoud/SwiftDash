package com.swiftdash.admin;

import com.swiftdash.admin.entity.Promotion;
import com.swiftdash.admin.entity.Zone;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

class AdminServiceDomainLogicTest {

    @Test
    void zoneDefaultsToActive() {
        Zone zone = new Zone();
        zone.setId(UUID.randomUUID());
        zone.setName("Downtown");
        zone.setBaseDeliveryFee(new BigDecimal("4.99"));

        assertThat(zone.isActive()).isTrue();
        assertThat(zone.getName()).isEqualTo("Downtown");
        assertThat(zone.getBaseDeliveryFee()).isEqualByComparingTo(new BigDecimal("4.99"));
    }

    @Test
    void zoneCanBeDeactivated() {
        Zone zone = new Zone();
        zone.setActive(true);

        zone.setActive(false);
        assertThat(zone.isActive()).isFalse();
    }

    @Test
    void promotionDefaultsToActive() {
        Promotion promo = new Promotion();
        promo.setId(UUID.randomUUID());
        promo.setCode("SAVE10");
        promo.setDiscountType(Promotion.DiscountType.PERCENT);
        promo.setDiscountValue(new BigDecimal("10.00"));

        assertThat(promo.isActive()).isTrue();
        assertThat(promo.getCode()).isEqualTo("SAVE10");
        assertThat(promo.getDiscountType()).isEqualTo(Promotion.DiscountType.PERCENT);
    }

    @Test
    void promotionSupportsFixedAndPercentDiscount() {
        Promotion percent = new Promotion();
        percent.setDiscountType(Promotion.DiscountType.PERCENT);
        assertThat(percent.getDiscountType()).isEqualTo(Promotion.DiscountType.PERCENT);

        Promotion fixed = new Promotion();
        fixed.setDiscountType(Promotion.DiscountType.FIXED);
        assertThat(fixed.getDiscountType()).isEqualTo(Promotion.DiscountType.FIXED);
    }

    @Test
    void promotionCanBeDeactivated() {
        Promotion promo = new Promotion();
        promo.setActive(true);

        promo.setActive(false);
        assertThat(promo.isActive()).isFalse();
    }

    @Test
    void promotionStoresValidityWindowAndLimits() {
        Promotion promo = new Promotion();
        promo.setId(UUID.randomUUID());
        promo.setCode("WELCOME20");
        promo.setDiscountValue(new BigDecimal("20.00"));
        promo.setMinOrder(new BigDecimal("30.00"));
        promo.setMaxDiscount(new BigDecimal("50.00"));
        promo.setStartsAt(Instant.parse("2026-01-01T00:00:00Z"));
        promo.setExpiresAt(Instant.parse("2026-12-31T23:59:59Z"));
        promo.setUsageLimit(1000);

        assertThat(promo.getMinOrder()).isEqualByComparingTo(new BigDecimal("30.00"));
        assertThat(promo.getMaxDiscount()).isEqualByComparingTo(new BigDecimal("50.00"));
        assertThat(promo.getStartsAt()).isEqualTo(Instant.parse("2026-01-01T00:00:00Z"));
        assertThat(promo.getExpiresAt()).isEqualTo(Instant.parse("2026-12-31T23:59:59Z"));
        assertThat(promo.getUsageLimit()).isEqualTo(1000);
    }
}
