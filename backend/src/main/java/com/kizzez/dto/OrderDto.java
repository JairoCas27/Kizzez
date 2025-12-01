package com.kizzez.dto;

import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class OrderDto {
    private Long id;
    private String orderNumber;
    private Long userId;
    private String username;
    private String customerName;
    private String customerDni;
    private String customerEmail;
    private String customerPhone;
    private String paymentMethod;
    private BigDecimal totalAmount;
    private BigDecimal taxAmount;
    private String status;
    private LocalDateTime createdAt;
    private List<OrderItemDto> orderItems;
    
    // Constructor sin argumentos
    public OrderDto() {}
    
    // Constructor con argumentos esenciales
    public OrderDto(Long id, String orderNumber, String customerName, 
                   BigDecimal totalAmount, String status, LocalDateTime createdAt) {
        this.id = id;
        this.orderNumber = orderNumber;
        this.customerName = customerName;
        this.totalAmount = totalAmount;
        this.status = status;
        this.createdAt = createdAt;
    }
}