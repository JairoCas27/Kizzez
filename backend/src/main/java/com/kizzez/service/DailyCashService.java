package com.kizzez.service;

import com.kizzez.entity.DailyCash;
import com.kizzez.exception.ResourceNotFoundException;
import com.kizzez.repository.DailyCashRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class DailyCashService {
    
    private final DailyCashRepository dailyCashRepository;
    
    public DailyCash getDailyCashByDate(LocalDate date) {
        return dailyCashRepository.findByDate(date)
            .orElseThrow(() -> new ResourceNotFoundException("Daily cash not found for date: " + date));
    }
    
    public DailyCash getDailyCashByDateAndStatus(LocalDate date, String status) {
        return dailyCashRepository.findByDateAndStatus(date, status)
            .orElseThrow(() -> new ResourceNotFoundException("Daily cash not found for date: " + date + " and status: " + status));
    }
    
    public List<DailyCash> getDailyCashByDateRange(LocalDate startDate, LocalDate endDate) {
        return dailyCashRepository.findByDateBetween(startDate, endDate);
    }
    
    public BigDecimal getTotalSalesByDateRange(LocalDate startDate, LocalDate endDate) {
        List<DailyCash> dailyCashes = dailyCashRepository.findByDateBetween(startDate, endDate);
        return dailyCashes.stream()
            .map(DailyCash::getTotalSales)
            .reduce(BigDecimal.ZERO, BigDecimal::add);
    }
    
    public List<DailyCash> getOpenCashRegisters() {
        return dailyCashRepository.findByStatus("OPEN");
    }
    
    public BigDecimal getWeeklySales() {
        LocalDate weekAgo = LocalDate.now().minusDays(7);
        List<DailyCash> weeklyCashes = dailyCashRepository.findByDateBetween(weekAgo, LocalDate.now());
        return weeklyCashes.stream()
            .map(DailyCash::getTotalSales)
            .reduce(BigDecimal.ZERO, BigDecimal::add);
    }
    
    public BigDecimal getMonthlySales() {
        LocalDate monthAgo = LocalDate.now().minusDays(30);
        List<DailyCash> monthlyCashes = dailyCashRepository.findByDateBetween(monthAgo, LocalDate.now());
        return monthlyCashes.stream()
            .map(DailyCash::getTotalSales)
            .reduce(BigDecimal.ZERO, BigDecimal::add);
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
    
    public DailyCash createOrUpdateDailyCash(DailyCash dailyCash) {
        Optional<DailyCash> existing = dailyCashRepository.findByDate(dailyCash.getDate());
        if (existing.isPresent()) {
            DailyCash existingCash = existing.get();
            existingCash.setOpeningBalance(dailyCash.getOpeningBalance());
            existingCash.setClosingBalance(dailyCash.getClosingBalance());
            existingCash.setTotalSales(dailyCash.getTotalSales());
            existingCash.setStatus(dailyCash.getStatus());
            return dailyCashRepository.save(existingCash);
        } else {
            return dailyCashRepository.save(dailyCash);
        }
    }
}