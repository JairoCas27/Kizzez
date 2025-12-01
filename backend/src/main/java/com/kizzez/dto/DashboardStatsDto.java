package com.kizzez.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class DashboardStatsDto {
    
    private long totalUsers;
    private long activeUsers;
    private long totalProducts;
    private long availableProducts;
    private long totalOrders;
    private long todayOrders;
    private BigDecimal todaySales;
    private BigDecimal weeklySales;
    private BigDecimal monthlySales;
    private BigDecimal averageDailySales;
    private long totalReservations;
    private long pendingReservations;
    private long totalCategories;
    private long activeCategories;
}