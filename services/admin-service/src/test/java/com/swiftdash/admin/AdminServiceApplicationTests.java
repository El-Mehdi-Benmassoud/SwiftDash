package com.swiftdash.admin;

import com.swiftdash.admin.dto.AlertDto;
import com.swiftdash.admin.dto.DashboardStatsDto;
import com.swiftdash.admin.dto.PromotionDto;
import com.swiftdash.admin.dto.ThrottleRuleDto;
import com.swiftdash.admin.dto.ZoneDto;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

class AdminServiceApplicationTests {

    @Test
    void zoneDtoCarriesNameFeeAndActiveFlag() {
        ZoneDto dto = new ZoneDto();
        dto.setId(UUID.randomUUID());
        dto.setName("East Side");
        dto.setCoveragePolygon("POLYGON((0 0, 1 0, 1 1, 0 1))");
        dto.setBaseDeliveryFee(new BigDecimal("5.50"));
        dto.setIsActive(true);

        assertThat(dto.getName()).isEqualTo("East Side");
        assertThat(dto.getBaseDeliveryFee()).isEqualByComparingTo(new BigDecimal("5.50"));
        assertThat(dto.isActive()).isTrue();
    }

    @Test
    void promotionDtoStoresCodeTypeAndValue() {
        PromotionDto dto = new PromotionDto();
        dto.setId(UUID.randomUUID());
        dto.setCode("SUMMER20");
        dto.setDiscountType("PERCENT");
        dto.setDiscountValue(new BigDecimal("20.00"));

        assertThat(dto.getCode()).isEqualTo("SUMMER20");
        assertThat(dto.getDiscountType()).isEqualTo("PERCENT");
        assertThat(dto.getDiscountValue()).isEqualByComparingTo(new BigDecimal("20.00"));
    }

    @Test
    void alertDtoHoldsTypeAndMessage() {
        AlertDto dto = new AlertDto();
        dto.setDriverUserId(UUID.randomUUID());
        dto.setOrderId(UUID.randomUUID());
        dto.setType("RATE_LIMIT");
        dto.setMessage("Rate limit approaching");

        assertThat(dto.getType()).isEqualTo("RATE_LIMIT");
        assertThat(dto.getMessage()).isEqualTo("Rate limit approaching");
    }

    @Test
    void throttleRuleDtoStoresLimitAndWindow() {
        ThrottleRuleDto dto = new ThrottleRuleDto();
        dto.setRole("CUSTOMER");
        dto.setPath("/orders/**");
        dto.setRpm(60);
        dto.setBurst(10);

        assertThat(dto.getRole()).isEqualTo("CUSTOMER");
        assertThat(dto.getPath()).isEqualTo("/orders/**");
        assertThat(dto.getRpm()).isEqualTo(60);
        assertThat(dto.getBurst()).isEqualTo(10);
    }

    @Test
    void dashboardStatsDtoAggregatesCounts() {
        DashboardStatsDto dto = new DashboardStatsDto();
        dto.setActiveOrders(1234L);
        dto.setDriversOnline(42L);
        dto.setMerchantsOnline(15L);
        dto.setAlerts(java.util.List.of("high_latency"));

        assertThat(dto.getActiveOrders()).isEqualTo(1234L);
        assertThat(dto.getDriversOnline()).isEqualTo(42L);
        assertThat(dto.getMerchantsOnline()).isEqualTo(15L);
        assertThat(dto.getAlerts()).containsExactly("high_latency");
    }
}
