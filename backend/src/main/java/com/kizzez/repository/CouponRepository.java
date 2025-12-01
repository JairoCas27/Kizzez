package com.kizzez.repository;

import com.kizzez.entity.Coupon;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface CouponRepository extends JpaRepository<Coupon, Long> {
    
    Optional<Coupon> findByCode(String code);
    
    List<Coupon> findByIsActiveTrue();
    
    List<Coupon> findByIsActiveTrueAndExpiryAfter(LocalDate date);
    
    List<Coupon> findByIsActiveFalse();
    
    @Query("SELECT c FROM Coupon c WHERE c.isActive = true AND c.expiry >= CURRENT_DATE AND (c.maxUsage IS NULL OR c.usageCount < c.maxUsage)")
    List<Coupon> findValidCoupons();
    
    boolean existsByCode(String code);
}