package com.kizzez.repository;

import com.kizzez.entity.DailyCash;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface DailyCashRepository extends JpaRepository<DailyCash, Long> {
    
    Optional<DailyCash> findByDate(LocalDate date);
    
    Optional<DailyCash> findByDateAndStatus(LocalDate date, String status);
    
    @Query("SELECT dc FROM DailyCash dc WHERE dc.date BETWEEN :startDate AND :endDate ORDER BY dc.date")
    List<DailyCash> findByDateRange(@Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);
    
    @Query("SELECT SUM(dc.totalSales) FROM DailyCash dc WHERE dc.date BETWEEN :startDate AND :endDate")
    BigDecimal getTotalSalesByDateRange(@Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);
    
    @Query("SELECT dc FROM DailyCash dc WHERE dc.status = 'OPEN'")
    List<DailyCash> findOpenCashRegisters();
    
    @Query("SELECT SUM(dc.totalSales) FROM DailyCash dc WHERE dc.date >= CURRENT_DATE - 7")
    BigDecimal getWeeklySales();
    
    @Query("SELECT SUM(dc.totalSales) FROM DailyCash dc WHERE dc.date >= CURRENT_DATE - 30")
    BigDecimal getMonthlySales();
    
    @Query("SELECT AVG(dc.totalSales) FROM DailyCash dc WHERE dc.date >= CURRENT_DATE - 30")
    BigDecimal getAverageDailySales();
}