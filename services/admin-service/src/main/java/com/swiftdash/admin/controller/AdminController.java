package com.swiftdash.admin.controller;

import com.swiftdash.admin.dto.ZoneDto;
import com.swiftdash.admin.dto.PromotionDto;
import com.swiftdash.admin.dto.ThrottleRuleDto;
import com.swiftdash.admin.dto.DashboardStatsDto;
import com.swiftdash.admin.service.AdminService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    // ==================== ZONES ====================

    @GetMapping("/zones")
    public ResponseEntity<List<ZoneDto>> listZones() {
        return ResponseEntity.ok(adminService.listZones(org.springframework.data.domain.PageRequest.of(0, 50)));
    }

    @PostMapping("/zones")
    public ResponseEntity<ZoneDto> createZone(@Valid @RequestBody ZoneDto request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(adminService.createZone(request));
    }

    @GetMapping("/zones/{zoneId}")
    public ResponseEntity<ZoneDto> getZone(@PathVariable UUID zoneId) {
        return ResponseEntity.ok(adminService.getZone(zoneId));
    }

    @PutMapping("/zones/{zoneId}")
    public ResponseEntity<ZoneDto> updateZone(@PathVariable UUID zoneId, @Valid @RequestBody ZoneDto request) {
        return ResponseEntity.ok(adminService.updateZone(zoneId, request));
    }

    @DeleteMapping("/zones/{zoneId}")
    public ResponseEntity<Void> deleteZone(@PathVariable UUID zoneId) {
        adminService.deleteZone(zoneId);
        return ResponseEntity.noContent().build();
    }

    // ==================== PROMOTIONS ====================

    @GetMapping("/promotions")
    public ResponseEntity<List<PromotionDto>> listPromotions(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size) {
        return ResponseEntity.ok(adminService.listPromotions(
            org.springframework.data.domain.PageRequest.of(page, size)));
    }

    @PostMapping("/promotions")
    public ResponseEntity<PromotionDto> createPromotion(@Valid @RequestBody PromotionDto request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(adminService.createPromotion(request));
    }

    @PutMapping("/promotions/{promotionId}")
    public ResponseEntity<PromotionDto> updatePromotion(@PathVariable UUID promotionId, @Valid @RequestBody PromotionDto request) {
        return ResponseEntity.ok(adminService.updatePromotion(promotionId, request));
    }

    @DeleteMapping("/promotions/{promotionId}")
    public ResponseEntity<Void> deletePromotion(@PathVariable UUID promotionId) {
        adminService.deletePromotion(promotionId);
        return ResponseEntity.noContent().build();
    }

    // ==================== THROTTLING ====================

    @GetMapping("/throttling")
    public ResponseEntity<List<ThrottleRuleDto>> getThrottling() {
        return ResponseEntity.ok(adminService.getThrottlingConfig());
    }

    @PutMapping("/throttling")
    public ResponseEntity<Void> updateThrottling(@Valid @RequestBody List<ThrottleRuleDto> rules) {
        adminService.updateThrottlingConfig(rules);
        return ResponseEntity.ok().build();
    }

    // ==================== DASHBOARD ====================

    @GetMapping("/dashboard/stats")
    public ResponseEntity<DashboardStatsDto> getDashboardStats() {
        return ResponseEntity.ok(adminService.getDashboardStats());
    }

    @GetMapping("/orders")
    public ResponseEntity<?> listOrders(
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        // TODO: Implement
        return ResponseEntity.ok().build();
    }

    @GetMapping("/dispatch/offers")
    public ResponseEntity<?> listOffers(
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        // TODO: Implement
        return ResponseEntity.ok().build();
    }

    @GetMapping("/actuator/gateway/routes")
    public ResponseEntity<?> listGatewayRoutes() {
        // TODO: Implement
        return ResponseEntity.ok().build();
    }
}