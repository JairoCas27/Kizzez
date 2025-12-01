package com.kizzez.service;

import com.kizzez.dto.DashboardStatsDto;
import com.kizzez.entity.DailyCash;
import com.kizzez.entity.Order;
import com.kizzez.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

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
        stats.setActiveUsers(userRepository.countByIsActiveTrue());
        
        // Product stats
        stats.setTotalProducts(productRepository.count());
        stats.setAvailableProducts(productRepository.countByIsAvailableTrue());
        
        // Order stats
        stats.setTotalOrders(orderRepository.count());
        stats.setTodayOrders(getTodayOrderCount());
        stats.setTodaySales(getTodayTotalSales());
        
        // Sales stats
        stats.setWeeklySales(getWeeklySales());
        stats.setMonthlySales(getMonthlySales());
        stats.setAverageDailySales(getAverageDailySales());
        
        // Reservation stats
        stats.setTotalReservations(reservationRepository.count());
        stats.setPendingReservations(reservationRepository.countByStatusAndReservationDateGreaterThanEqual("PENDING", LocalDate.now()));
        
        // Category stats
        stats.setTotalCategories(categoryRepository.count());
        stats.setActiveCategories(categoryRepository.findByIsActiveTrue().size());
        
        return stats;
    }
    
    public BigDecimal getDailySales(LocalDate date) {
        return dailyCashRepository.findByDate(date)
            .map(DailyCash::getTotalSales)
            .orElse(BigDecimal.ZERO);
    }
    
    public BigDecimal getWeeklySales() {
        LocalDate weekAgo = LocalDate.now().minusDays(7);
        return calculateTotalSalesAfter(weekAgo);
    }
    
    public BigDecimal getMonthlySales() {
        LocalDate monthAgo = LocalDate.now().minusDays(30);
        return calculateTotalSalesAfter(monthAgo);
    }
    
    public BigDecimal getAverageDailySales() {
        LocalDate monthAgo = LocalDate.now().minusDays(30);
        List<DailyCash> dailyCashes = dailyCashRepository.findByDateBetween(monthAgo, LocalDate.now());
        
        if (dailyCashes.isEmpty()) {
            return BigDecimal.ZERO;
        }
        
        BigDecimal total = dailyCashes.stream()
            .map(DailyCash::getTotalSales)
            .reduce(BigDecimal.ZERO, BigDecimal::add);
        
        return total.divide(BigDecimal.valueOf(dailyCashes.size()), 2, RoundingMode.HALF_UP);
    }
    
    public Long getTodayOrderCount() {
        LocalDateTime startOfDay = LocalDateTime.now().toLocalDate().atStartOfDay();
        LocalDateTime endOfDay = LocalDateTime.now().toLocalDate().atTime(LocalTime.MAX);
        return orderRepository.countByCreatedAtBetween(startOfDay, endOfDay);
    }
    
    public BigDecimal getTodayTotalSales() {
        LocalDateTime startOfDay = LocalDateTime.now().toLocalDate().atStartOfDay();
        LocalDateTime endOfDay = LocalDateTime.now().toLocalDate().atTime(LocalTime.MAX);
        
        List<Order> todayOrders = orderRepository.findByCreatedAtBetweenAndStatus(startOfDay, endOfDay, "COMPLETED");
        return todayOrders.stream()
            .map(Order::getTotalAmount)
            .reduce(BigDecimal.ZERO, BigDecimal::add);
    }
    
    private BigDecimal calculateTotalSalesAfter(LocalDate startDate) {
        List<DailyCash> dailyCashes = dailyCashRepository.findByDateBetween(startDate, LocalDate.now());
        return dailyCashes.stream()
            .map(DailyCash::getTotalSales)
            .reduce(BigDecimal.ZERO, BigDecimal::add);
    }
}