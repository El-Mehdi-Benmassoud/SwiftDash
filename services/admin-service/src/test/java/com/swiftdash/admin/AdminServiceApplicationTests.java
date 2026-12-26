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
        dto.setBaseDeliveryFee(new BigDecimal("5.50"));
        dto.setActive(true);

        assertThat(dto.getName()).isEqualTo("East Side");
        assertThat(dto.getBaseDeliveryFee()).isEqualByComparingTo(new BigDecimal("5.50"));
        assertThat(dto.isActive()).isTrue();
    }

    @Test
    void promotionDtoStoresCodeTypeAndValue() {
        PromotionDto dto = new PromotionDto();
        dto.setId(UUID.randomUUID());
        dto.setCode("SUMMER20");
        dto.setDiscountType(com.swiftdash.admin.dto.PromotionDto.DiscountType.PERCENT);
        dto.setDiscountValue(new BigDecimal("20.00"));

        assertThat(dto.getCode()).isEqualTo("SUMMER20");
        assertThat(dto.getDiscountType()).isEqualTo(com.swiftdash.admin.dto.PromotionDto.DiscountType.PERCENT);
        assertThat(dto.getDiscountValue()).isEqualByComparingTo(new BigDecimal("20.00"));
    }

    @Test
    void alertDtoHoldsSeverityAndMessage() {
        AlertDto dto = new AlertDto();
        dto.setId(UUID.randomUUID());
        dto.setSeverity("HIGH");
        dto.setMessage("Rate limit approaching");
        dto.setCreatedAt(Instant.now());

        assertThat(dto.getSeverity()).isEqualTo("HIGH");
        assertThat(dto.getMessage()).isEqualTo("Rate limit approaching");
        assertThat(dto.getCreatedAt()).isNotNull();
    }

    @Test
    void throttleRuleDtoStoresLimitAndWindow() {
        ThrottleRuleDto dto = new ThrottleRuleDto();
        dto.setId(UUID.randomUUID());
        dto.setEndpoint("/orders/**");
        dto.setLimit(60);
        dto.setWindowSeconds(60);

        assertThat(dto.getEndpoint()).isEqualTo("/orders/**");
        assertThat(dto.getLimit()).isEqualTo(60);
        assertThat(dto.getWindowSeconds()).isEqualTo(60);
    }

    @Test
    void dashboardStatsDtoAggregatesCounts() {
        DashboardStatsDto dto = new DashboardStatsDto();
        dto.setId(UUID.randomUUID());
        dto.setTotalOrders(1234);
        dto.setActiveDrivers(42);
        dto.setRevenue(new BigDecimal("8950.75"));

        assertThat(dto.getTotalOrders()).isEqualTo(1234);
        assertThat(dto.getActiveDrivers()).isEqualTo(42);
        assertThat(dto.getRevenue()).isEqualByComparingTo(new BigDecimal("8950.75"));
    }
}
