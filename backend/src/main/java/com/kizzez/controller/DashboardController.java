package com.kizzez.controller;

import com.kizzez.dto.DashboardStatsDto;
import com.kizzez.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;

@RestController
@RequestMapping("/api/dashboard")
@CrossOrigin(origins = "*", maxAge = 3600)
@RequiredArgsConstructor
public class DashboardController {
    
    private final DashboardService dashboardService;
    
    @GetMapping("/stats")
    @PreAuthorize("hasRole('ADMIN') or hasRole('CONTADOR')")
    public ResponseEntity<DashboardStatsDto> getDashboardStats() {
        DashboardStatsDto stats = dashboardService.getDashboardStats();
        return ResponseEntity.ok(stats);
    }
    
    @GetMapping("/daily-sales")
    @PreAuthorize("hasRole('ADMIN') or hasRole('CONTADOR')")
    public ResponseEntity<BigDecimal> getDailySales(@RequestParam LocalDate date) {
        BigDecimal sales = dashboardService.getDailySales(date);
        return ResponseEntity.ok(sales);
    }
    
    @GetMapping("/weekly-sales")
    @PreAuthorize("hasRole('ADMIN') or hasRole('CONTADOR')")
    public ResponseEntity<BigDecimal> getWeeklySales() {
        BigDecimal sales = dashboardService.getWeeklySales();
        return ResponseEntity.ok(sales);
    }
    
    @GetMapping("/monthly-sales")
    @PreAuthorize("hasRole('ADMIN') or hasRole('CONTADOR')")
    public ResponseEntity<BigDecimal> getMonthlySales() {
        BigDecimal sales = dashboardService.getMonthlySales();
        return ResponseEntity.ok(sales);
    }
    
    @GetMapping("/average-daily-sales")
    @PreAuthorize("hasRole('ADMIN') or hasRole('CONTADOR')")
    public ResponseEntity<BigDecimal> getAverageDailySales() {
        BigDecimal sales = dashboardService.getAverageDailySales();
        return ResponseEntity.ok(sales);
    }
    
    @GetMapping("/today-orders")
    @PreAuthorize("hasRole('ADMIN') or hasRole('CAJERO') or hasRole('CONTADOR')")
    public ResponseEntity<Long> getTodayOrderCount() {
        Long count = dashboardService.getTodayOrderCount();
        return ResponseEntity.ok(count);
    }
    
    @GetMapping("/today-sales")
    @PreAuthorize("hasRole('ADMIN') or hasRole('CAJERO') or hasRole('CONTADOR')")
    public ResponseEntity<BigDecimal> getTodayTotalSales() {
        BigDecimal sales = dashboardService.getTodayTotalSales();
        return ResponseEntity.ok(sales);
    }
}