package com.kizzez.dto;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CouponDto {
    private Long id;
    
    @NotBlank(message = "Código del cupón es requerido")
    @Size(max = 50, message = "El código no puede exceder 50 caracteres")
    private String code;
    
    @NotNull(message = "Descuento es requerido")
    @Min(value = 1, message = "El descuento debe ser al menos 1%")
    @Max(value = 100, message = "El descuento no puede exceder 100%")
    private Integer discount;
    
    @NotNull(message = "Fecha de expiración es requerida")
    @Future(message = "La fecha de expiración debe ser futura")
    private LocalDate expiry;
    
    private Boolean isActive = true;
    private Integer usageCount = 0;
    private Integer maxUsage;
    private BigDecimal minOrderAmount; // Cambiar Double por BigDecimal
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}