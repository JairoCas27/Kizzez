package com.kizzez.service;

import com.kizzez.dto.CouponDto;
import com.kizzez.entity.Coupon;
import com.kizzez.repository.CouponRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CouponService {
    
    private final CouponRepository couponRepository;
    
    public List<CouponDto> getAllCoupons() {
        return couponRepository.findAll()
                .stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }
    
    public List<CouponDto> getActiveCoupons() {
        return couponRepository.findByIsActiveTrue()
                .stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }
    
    public List<CouponDto> getValidCoupons() {
        LocalDate today = LocalDate.now();
        List<Coupon> activeCoupons = couponRepository.findByIsActiveTrueAndExpiryGreaterThanEqual(today);
        
        return activeCoupons.stream()
                .filter(coupon -> coupon.getMaxUsage() == null || coupon.getUsageCount() < coupon.getMaxUsage())
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }
    
    public Optional<CouponDto> getCouponById(Long id) {
        return couponRepository.findById(id)
                .map(this::convertToDto);
    }
    
    public Optional<CouponDto> getCouponByCode(String code) {
        return couponRepository.findByCode(code)
                .map(this::convertToDto);
    }
    
    public CouponDto createCoupon(CouponDto couponDto) {
        if (couponRepository.existsByCode(couponDto.getCode())) {
            throw new RuntimeException("El código del cupón ya existe");
        }
        
        Coupon coupon = convertToEntity(couponDto);
        Coupon saved = couponRepository.save(coupon);
        return convertToDto(saved);
    }
    
    public CouponDto updateCoupon(Long id, CouponDto couponDto) {
        Coupon existingCoupon = couponRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Cupón no encontrado"));
        
        if (!existingCoupon.getCode().equals(couponDto.getCode()) && 
            couponRepository.existsByCode(couponDto.getCode())) {
            throw new RuntimeException("El código del cupón ya existe");
        }
        
        existingCoupon.setCode(couponDto.getCode());
        existingCoupon.setDiscount(couponDto.getDiscount());
        existingCoupon.setExpiry(couponDto.getExpiry());
        existingCoupon.setIsActive(couponDto.getIsActive());
        existingCoupon.setMaxUsage(couponDto.getMaxUsage());
        existingCoupon.setMinOrderAmount(couponDto.getMinOrderAmount());
        
        Coupon updated = couponRepository.save(existingCoupon);
        return convertToDto(updated);
    }
    
    public void deleteCoupon(Long id) {
        couponRepository.deleteById(id);
    }
    
    public boolean validateCoupon(String code, BigDecimal orderAmount) {
        Optional<Coupon> couponOpt = couponRepository.findByCode(code);
        if (couponOpt.isEmpty()) {
            return false;
        }
        
        Coupon coupon = couponOpt.get();
        
        if (!coupon.getIsActive()) {
            return false;
        }
        
        if (coupon.getExpiry().isBefore(LocalDate.now())) {
            return false;
        }
        
        if (coupon.getMaxUsage() != null && coupon.getUsageCount() >= coupon.getMaxUsage()) {
            return false;
        }
        
        if (coupon.getMinOrderAmount() != null && orderAmount != null && 
            orderAmount.compareTo(coupon.getMinOrderAmount()) < 0) {
            return false;
        }
        
        return true;
    }
    
    public void incrementUsage(String code) {
        Optional<Coupon> couponOpt = couponRepository.findByCode(code);
        if (couponOpt.isPresent()) {
            Coupon coupon = couponOpt.get();
            coupon.setUsageCount(coupon.getUsageCount() + 1);
            couponRepository.save(coupon);
        }
    }
    
    private CouponDto convertToDto(Coupon coupon) {
        CouponDto dto = new CouponDto();
        dto.setId(coupon.getId());
        dto.setCode(coupon.getCode());
        dto.setDiscount(coupon.getDiscount());
        dto.setExpiry(coupon.getExpiry());
        dto.setIsActive(coupon.getIsActive());
        dto.setUsageCount(coupon.getUsageCount());
        dto.setMaxUsage(coupon.getMaxUsage());
        dto.setMinOrderAmount(coupon.getMinOrderAmount());
        dto.setCreatedAt(coupon.getCreatedAt());
        dto.setUpdatedAt(coupon.getUpdatedAt());
        return dto;
    }
    
    private Coupon convertToEntity(CouponDto dto) {
        Coupon coupon = new Coupon();
        coupon.setId(dto.getId());
        coupon.setCode(dto.getCode());
        coupon.setDiscount(dto.getDiscount());
        coupon.setExpiry(dto.getExpiry());
        coupon.setIsActive(dto.getIsActive());
        coupon.setUsageCount(dto.getUsageCount() != null ? dto.getUsageCount() : 0);
        coupon.setMaxUsage(dto.getMaxUsage());
        coupon.setMinOrderAmount(dto.getMinOrderAmount());
        return coupon;
    }
}