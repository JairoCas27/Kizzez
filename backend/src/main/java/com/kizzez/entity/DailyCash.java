package com.kizzez.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "daily_cash")
@Data
@NoArgsConstructor
@AllArgsConstructor
@EntityListeners(AuditingEntityListener.class)
public class DailyCash {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "date", unique = true, nullable = false)
    private LocalDate date;
    
    @Column(name = "opening_balance", precision = 10, scale = 2)
    private BigDecimal openingBalance = BigDecimal.ZERO;
    
    @Column(name = "closing_balance", precision = 10, scale = 2)
    private BigDecimal closingBalance = BigDecimal.ZERO;
    
    @Column(name = "total_sales", precision = 10, scale = 2)
    private BigDecimal totalSales = BigDecimal.ZERO;
    
    @Column(name = "total_expenses", precision = 10, scale = 2)
    private BigDecimal totalExpenses = BigDecimal.ZERO;
    
    @Column(length = 20)
    private String status = "OPEN";
    
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "opened_by", referencedColumnName = "id")
    private User openedBy;
    
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "closed_by", referencedColumnName = "id")
    private User closedBy;
    
    @Column(name = "opened_at")
    private LocalDateTime openedAt;
    
    @Column(name = "closed_at")
    private LocalDateTime closedAt;
    
    @CreatedDate
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;
}