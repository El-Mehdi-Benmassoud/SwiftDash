package com.swiftdash.admin.service;

import com.swiftdash.admin.dto.ZoneDto;
import com.swiftdash.admin.dto.PromotionDto;
import com.swiftdash.admin.dto.ThrottleRuleDto;
import com.swiftdash.admin.dto.DashboardStatsDto;
import com.swiftdash.admin.entity.Zone;
import com.swiftdash.admin.entity.Promotion;
import com.swiftdash.admin.repository.ZoneRepository;
import com.swiftdash.admin.repository.PromotionRepository;
import com.swiftdash.shared.exception.NotFoundException;
import com.swiftdash.shared.exception.ConflictException;
import com.swiftdash.shared.exception.BadRequestException;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final ZoneRepository zoneRepository;
    private final PromotionRepository promotionRepository;

    // ==================== ZONE MANAGEMENT ====================

    public ZoneDto createZone(ZoneDto request) {
        Zone zone = new Zone();
        zone.setName(request.getName());
        zone.setCoveragePolygon(request.getCoveragePolygon());
        zone.setBaseDeliveryFee(request.getBaseDeliveryFee());
        zone.setActive(Boolean.TRUE.equals(request.getIsActive()));

        Zone saved = zoneRepository.save(zone);
        return toZoneDto(saved);
    }

    public ZoneDto getZone(UUID zoneId) {
        return zoneRepository.findById(zoneId)
            .map(this::toZoneDto)
            .orElseThrow(() -> new com.swiftdash.shared.exception.NotFoundException("ZONE_NOT_FOUND", "Zone not found"));
    }

    public List<ZoneDto> listZones(Pageable pageable) {
        return zoneRepository.findAllByIsActiveTrue(pageable)
            .stream().map(this::toZoneDto).collect(Collectors.toList());
    }

    @Transactional
    public ZoneDto updateZone(UUID zoneId, ZoneDto request) {
        Zone zone = zoneRepository.findById(zoneId)
            .orElseThrow(() -> new com.swiftdash.shared.exception.NotFoundException("ZONE_NOT_FOUND", "Zone not found"));

        if (request.getName() != null) zone.setName(request.getName());
        if (request.getCoveragePolygon() != null) zone.setCoveragePolygon(request.getCoveragePolygon());
        if (request.getBaseDeliveryFee() != null) zone.setBaseDeliveryFee(request.getBaseDeliveryFee());
        if (request.getIsActive() != null) zone.setActive(Boolean.TRUE.equals(request.getIsActive()));

        return toZoneDto(zoneRepository.save(zone));
    }

    @Transactional
    public void deleteZone(UUID zoneId) {
        Zone zone = zoneRepository.findById(zoneId)
            .orElseThrow(() -> new com.swiftdash.shared.exception.NotFoundException("ZONE_NOT_FOUND", "Zone not found"));
        zone.setActive(false);
        zoneRepository.save(zone);
    }

    // ==================== PROMOTION MANAGEMENT ====================

    @Transactional
    public PromotionDto createPromotion(PromotionDto request) {
        // Check for duplicate code
        if (promotionRepository.existsByCode(request.getCode())) {
            throw new ConflictException("PROMO_CODE_EXISTS", "Promotion code already exists");
        }

        Promotion promotion = new Promotion();
        promotion.setCode(request.getCode());
        promotion.setDiscountType(Promotion.DiscountType.valueOf(request.getDiscountType()));
        promotion.setDiscountValue(request.getDiscountValue());
        promotion.setMinOrder(request.getMinOrder());
        promotion.setMaxDiscount(request.getMaxDiscount());
        promotion.setStartsAt(request.getStartsAt());
        promotion.setExpiresAt(request.getExpiresAt());
        promotion.setActive(Boolean.TRUE.equals(request.getIsActive()));
        promotion.setUsageLimit(request.getUsageLimit());

        Promotion saved = promotionRepository.save(promotion);
        return toPromotionDto(saved);
    }

    public List<PromotionDto> listPromotions(Pageable pageable) {
        return promotionRepository.findAllByIsActiveTrue(pageable)
            .stream().map(this::toPromotionDto).collect(Collectors.toList());
    }

    @Transactional
    public PromotionDto updatePromotion(UUID promotionId, PromotionDto request) {
        Promotion promotion = promotionRepository.findById(promotionId)
            .orElseThrow(() -> new com.swiftdash.shared.exception.NotFoundException("PROMO_NOT_FOUND", "Promotion not found"));

        if (request.getCode() != null && !promotion.getCode().equals(request.getCode())) {
            if (promotionRepository.existsByCode(request.getCode())) {
                throw new ConflictException("PROMO_CODE_EXISTS", "Promotion code already exists");
            }
            promotion.setCode(request.getCode());
        }

        if (request.getDiscountType() != null) promotion.setDiscountType(Promotion.DiscountType.valueOf(request.getDiscountType()));
        if (request.getDiscountValue() != null) promotion.setDiscountValue(request.getDiscountValue());
        if (request.getMinOrder() != null) promotion.setMinOrder(request.getMinOrder());
        if (request.getMaxDiscount() != null) promotion.setMaxDiscount(request.getMaxDiscount());
        if (request.getStartsAt() != null) promotion.setStartsAt(request.getStartsAt());
        if (request.getExpiresAt() != null) promotion.setExpiresAt(request.getExpiresAt());
        if (request.getIsActive() != null) promotion.setActive(Boolean.TRUE.equals(request.getIsActive()));
        if (request.getUsageLimit() != null) promotion.setUsageLimit(request.getUsageLimit());

        return toPromotionDto(promotionRepository.save(promotion));
    }

    @Transactional
    public void deletePromotion(UUID promotionId) {
        Promotion promotion = promotionRepository.findById(promotionId)
            .orElseThrow(() -> new com.swiftdash.shared.exception.NotFoundException("PROMO_NOT_FOUND", "Promotion not found"));
        promotion.setActive(false);
        promotionRepository.save(promotion);
    }

    // ==================== THROTTLING CONFIG ====================

    public List<ThrottleRuleDto> getThrottlingConfig() {
        // Return current throttling configuration
        return List.of(
            new ThrottleRuleDto("CUSTOMER", "/orders", 60, 10),
            new ThrottleRuleDto("MERCHANT", "/menu", 100, 20),
            new ThrottleRuleDto("DRIVER", "/dispatch", 120, 30)
        );
    }

    @Transactional
    public void updateThrottlingConfig(List<ThrottleRuleDto> rules) {
        // TODO: Persist to Redis/DB and update gateway config
        // For now just validate
        for (ThrottleRuleDto rule : rules) {
            if (rule.getRpm() <= 0 || rule.getBurst() <= 0) {
                throw new com.swiftdash.shared.exception.BadRequestException("INVALID_THROTTLE", "RPM and burst must be positive");
            }
        }
        // TODO: Persist to Redis/DB
    }

    // ==================== DASHBOARD STATS ====================

    public DashboardStatsDto getDashboardStats() {
        long activeOrders = 0; // TODO: Query from order-service
        long driversOnline = 0; // TODO: Query from dispatch-service
        long merchantsOnline = 0; // TODO: Query from restaurant-service
        List<String> alerts = List.of(); // TODO: Fetch alerts

        return new DashboardStatsDto(activeOrders, driversOnline, merchantsOnline, alerts);
    }

    // Helper methods
    private ZoneDto toZoneDto(Zone zone) {
        ZoneDto dto = new ZoneDto();
        dto.setId(zone.getId());
        dto.setName(zone.getName());
        dto.setCoveragePolygon(zone.getCoveragePolygon());
        dto.setBaseDeliveryFee(zone.getBaseDeliveryFee());
        dto.setIsActive(zone.isActive());
        dto.setCreatedAt(zone.getCreatedAt());
        dto.setUpdatedAt(zone.getUpdatedAt());
        return dto;
    }

    private PromotionDto toPromotionDto(Promotion promotion) {
        PromotionDto dto = new PromotionDto();
        dto.setId(promotion.getId());
        dto.setCode(promotion.getCode());
        dto.setDiscountType(promotion.getDiscountType().name());
        dto.setDiscountValue(promotion.getDiscountValue());
        dto.setMinOrder(promotion.getMinOrder());
        dto.setMaxDiscount(promotion.getMaxDiscount());
        dto.setStartsAt(promotion.getStartsAt());
        dto.setExpiresAt(promotion.getExpiresAt());
        dto.setIsActive(promotion.isActive());
        dto.setUsageLimit(promotion.getUsageLimit());
        dto.setCreatedAt(promotion.getCreatedAt());
        dto.setUpdatedAt(promotion.getUpdatedAt());
        return dto;
    }
}