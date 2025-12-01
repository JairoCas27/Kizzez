package com.kizzez.controller;

import com.kizzez.dto.CouponDto;
import com.kizzez.service.CouponService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/coupons")
@CrossOrigin(origins = "*", maxAge = 3600)
@RequiredArgsConstructor
public class CouponController {
    
    private final CouponService couponService;
    
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<CouponDto>> getAllCoupons() {
        List<CouponDto> coupons = couponService.getAllCoupons();
        return ResponseEntity.ok(coupons);
    }
    
    @GetMapping("/active")
    public ResponseEntity<List<CouponDto>> getActiveCoupons() {
        List<CouponDto> coupons = couponService.getActiveCoupons();
        return ResponseEntity.ok(coupons);
    }
    
    @GetMapping("/valid")
    public ResponseEntity<List<CouponDto>> getValidCoupons() {
        List<CouponDto> coupons = couponService.getValidCoupons();
        return ResponseEntity.ok(coupons);
    }
    
    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<CouponDto> getCouponById(@PathVariable Long id) {
        return couponService.getCouponById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
    
    @GetMapping("/code/{code}")
    public ResponseEntity<CouponDto> getCouponByCode(@PathVariable String code) {
        return couponService.getCouponByCode(code)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
    
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<CouponDto> createCoupon(@Valid @RequestBody CouponDto couponDto) {
        CouponDto createdCoupon = couponService.createCoupon(couponDto);
        return ResponseEntity.ok(createdCoupon);
    }
    
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<CouponDto> updateCoupon(@PathVariable Long id, @Valid @RequestBody CouponDto couponDto) {
        CouponDto updatedCoupon = couponService.updateCoupon(id, couponDto);
        return ResponseEntity.ok(updatedCoupon);
    }
    
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteCoupon(@PathVariable Long id) {
        couponService.deleteCoupon(id);
        return ResponseEntity.noContent().build();
    }
    
    @PostMapping("/validate")
    public ResponseEntity<Map<String, Object>> validateCoupon(
            @RequestParam String code,
            @RequestParam(required = false) BigDecimal orderAmount) {
        
        boolean isValid = couponService.validateCoupon(code, orderAmount);
        Map<String, Object> response = Map.of(
            "valid", isValid,
            "code", code
        );
        return ResponseEntity.ok(response);
    }
    
    @PostMapping("/{code}/use")
    public ResponseEntity<Map<String, Object>> useCoupon(@PathVariable String code) {
        couponService.incrementUsage(code);
        Map<String, Object> response = Map.of(
            "message", "Cupón utilizado exitosamente",
            "code", code
        );
        return ResponseEntity.ok(response);
    }
}