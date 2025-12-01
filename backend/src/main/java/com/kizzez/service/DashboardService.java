package com.kizzez.service;

import com.kizzez.dto.DashboardStatsDto;
import com.kizzez.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

@Service
@RequiredArgsConstructor
public class DashboardService {
    
    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;
    private final ReservationRepository reservationRepository;
    private final CategoryRepository categoryRepository;
    private final DailyCashRepository dailyCashRepository;
    
    public DashboardStatsDto getDashboardStats() {
        DashboardStatsDto stats = new DashboardStatsDto();
        
        // User stats
        stats.setTotalUsers(userRepository.count());
        stats.setActiveUsers(userRepository.countActiveUsers());
        
        // Product stats
        stats.setTotalProducts(productRepository.count());
        stats.setAvailableProducts(productRepository.countAvailableProducts());
        
        // Order stats
        stats.setTotalOrders(orderRepository.count());
        stats.setTodayOrders(orderRepository.countTodayOrders());
        stats.setTodaySales(orderRepository.getTodayTotalSales());
        
        // Weekly and monthly sales
        LocalDateTime weekAgo = LocalDateTime.now().minusDays(7);
        LocalDateTime monthAgo = LocalDateTime.now().minusDays(30);
        LocalDateTime now = LocalDateTime.now();
        
        stats.setWeeklySales(dailyCashRepository.getWeeklySales());
        stats.setMonthlySales(dailyCashRepository.getMonthlySales());
        
        // Reservation stats
        stats.setTotalReservations(reservationRepository.count());
        stats.setPendingReservations(reservationRepository.countPendingReservations());
        
        // Category stats
        stats.setTotalCategories(categoryRepository.count());
        stats.setActiveCategories(categoryRepository.findByIsActiveTrue().size());
        
        return stats;
    }
    
    public BigDecimal getDailySales(LocalDate date) {
        return dailyCashRepository.findByDate(date)
            .map(dailyCash -> dailyCash.getTotalSales())
            .orElse(BigDecimal.ZERO);
    }
    
    public BigDecimal getWeeklySales() {
        return dailyCashRepository.getWeeklySales();
    }
    
    public BigDecimal getMonthlySales() {
        return dailyCashRepository.getMonthlySales();
    }
    
    public BigDecimal getAverageDailySales() {
        return dailyCashRepository.getAverageDailySales();
    }
    
    public long getTodayOrderCount() {
        return orderRepository.countTodayOrders();
    }
    
    public BigDecimal getTodayTotalSales() {
        return orderRepository.getTodayTotalSales();
    }
}