package com.kizzez.controller;

import com.kizzez.dto.OrderDto;
import com.kizzez.service.OrderService;
import com.kizzez.service.BoletaService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Date;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin(origins = "*", maxAge = 3600)
@RequiredArgsConstructor
public class OrderController {
    
    private final OrderService orderService;
    private final BoletaService boletaService;
    
    @GetMapping
    @PreAuthorize("hasRole('ADMIN') or hasRole('CAJERO') or hasRole('CONTADOR')")
    public ResponseEntity<List<OrderDto>> getAllOrders() {
        List<OrderDto> orders = orderService.getAllOrders();
        return ResponseEntity.ok(orders);
    }
    
    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('CAJERO') or hasRole('CONTADOR')")
    public ResponseEntity<OrderDto> getOrderById(@PathVariable Long id) {
        OrderDto order = orderService.getOrderById(id);
        return ResponseEntity.ok(order);
    }
    
    @GetMapping("/order-number/{orderNumber}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('CAJERO') or hasRole('CONTADOR')")
    public ResponseEntity<OrderDto> getOrderByOrderNumber(@PathVariable String orderNumber) {
        OrderDto order = orderService.getOrderByOrderNumber(orderNumber);
        return ResponseEntity.ok(order);
    }
    
    @PostMapping
    @PreAuthorize("hasRole('ADMIN') or hasRole('CAJERO') or hasRole('CLIENTE')") // AGREGAR CLIENTE
    public ResponseEntity<?> createOrder(@Valid @RequestBody OrderDto orderDto) {
        try {
            System.out.println("🎯 Recibiendo orden en controller para: " + orderDto.getCustomerName());
            System.out.println("📦 Items: " + orderDto.getOrderItems().size());
            
            OrderDto createdOrder = orderService.createOrder(orderDto);
            
            // Respuesta exitosa MEJORADA
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "✅ Venta procesada exitosamente");
            response.put("order", createdOrder);
            response.put("orderNumber", createdOrder.getOrderNumber());
            response.put("totalAmount", createdOrder.getTotalAmount());
            response.put("boletaGenerada", true);
            response.put("correoEnviado", createdOrder.getCustomerEmail() != null);
            
            System.out.println("✅ Orden creada exitosamente: " + createdOrder.getOrderNumber());
            System.out.println("💰 Total: " + createdOrder.getTotalAmount());
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            System.err.println("❌ Error creando orden: " + e.getMessage());
            e.printStackTrace();
            
            // Respuesta de error MEJORADA
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("error", e.getMessage());
            errorResponse.put("timestamp", new java.util.Date());
            
            return ResponseEntity.badRequest().body(errorResponse);
        }
    }
    
    @PostMapping("/client")
    @PreAuthorize("hasRole('CLIENTE')")
    public ResponseEntity<?> createClientOrder(@Valid @RequestBody OrderDto orderDto) {
        try {
            System.out.println("🎯 Recibiendo orden de CLIENTE para: " + orderDto.getCustomerName());
            
            // Forzar el estado PENDING para clientes
            orderDto.setStatus("PENDING");
            
            OrderDto createdOrder = orderService.createOrder(orderDto);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "✅ Pedido creado exitosamente - Estado: PENDIENTE");
            response.put("order", createdOrder);
            response.put("orderNumber", createdOrder.getOrderNumber());
            response.put("status", "PENDING");
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            System.err.println("❌ Error creando orden de cliente: " + e.getMessage());
            
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("error", e.getMessage());
            
            return ResponseEntity.badRequest().body(errorResponse);
        }
    }

    @GetMapping("/{id}/boleta")
    @PreAuthorize("hasRole('ADMIN') or hasRole('CAJERO') or hasRole('CONTADOR')")
    public ResponseEntity<byte[]> descargarBoleta(@PathVariable Long id) {
        try {
            byte[] pdfBytes = boletaService.generarBoletaPdf(id);
            
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_PDF);
            headers.setContentDispositionFormData("attachment", "boleta_" + id + ".pdf");
            headers.setCacheControl("must-revalidate, post-check=0, pre-check=0");
            
            return new ResponseEntity<>(pdfBytes, headers, HttpStatus.OK);
            
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @GetMapping("/{id}/boleta/view")
    @PreAuthorize("hasRole('ADMIN') or hasRole('CAJERO') or hasRole('CONTADOR')")
    public ResponseEntity<byte[]> verBoleta(@PathVariable Long id) {
        try {
            byte[] pdfBytes = boletaService.generarBoletaPdf(id);
            
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_PDF);
            headers.setContentDispositionFormData("inline", "boleta_" + id + ".pdf");
            
            return new ResponseEntity<>(pdfBytes, headers, HttpStatus.OK);
            
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @PutMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN') or hasRole('CAJERO')")
    public ResponseEntity<OrderDto> updateOrderStatus(@PathVariable Long id, @RequestParam String status) {
        OrderDto updatedOrder = orderService.updateOrderStatus(id, status);
        return ResponseEntity.ok(updatedOrder);
    }
    
    @GetMapping("/user/{userId}")
    @PreAuthorize("hasRole('ADMIN') or #userId == authentication.principal.id")
    public ResponseEntity<List<OrderDto>> getOrdersByUserId(@PathVariable Long userId) {
        List<OrderDto> orders = orderService.getOrdersByUserId(userId);
        return ResponseEntity.ok(orders);
    }
    
    @GetMapping("/status/{status}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('CAJERO') or hasRole('CONTADOR')")
    public ResponseEntity<List<OrderDto>> getOrdersByStatus(@PathVariable String status) {
        List<OrderDto> orders = orderService.getOrdersByStatus(status);
        return ResponseEntity.ok(orders);
    }
    
    @GetMapping("/date-range")
    @PreAuthorize("hasRole('ADMIN') or hasRole('CAJERO') or hasRole('CONTADOR')")
    public ResponseEntity<List<OrderDto>> getOrdersByDateRange(
            @RequestParam LocalDateTime startDate, 
            @RequestParam LocalDateTime endDate) {
        List<OrderDto> orders = orderService.getOrdersByDateRange(startDate, endDate);
        return ResponseEntity.ok(orders);
    }
    
    @GetMapping("/total-sales")
    @PreAuthorize("hasRole('ADMIN') or hasRole('CONTADOR')")
    public ResponseEntity<BigDecimal> getTotalSalesByDateRange(
            @RequestParam LocalDateTime startDate, 
            @RequestParam LocalDateTime endDate) {
        BigDecimal totalSales = orderService.getTotalSalesByDateRange(startDate, endDate);
        return ResponseEntity.ok(totalSales);
    }
    
    @GetMapping("/count/completed")
    @PreAuthorize("hasRole('ADMIN') or hasRole('CONTADOR')")
    public ResponseEntity<Long> countCompletedOrdersByDateRange(
            @RequestParam LocalDateTime startDate, 
            @RequestParam LocalDateTime endDate) {
        Long count = orderService.countCompletedOrdersByDateRange(startDate, endDate);
        return ResponseEntity.ok(count);
    }
    
    @GetMapping("/count/today")
    @PreAuthorize("hasRole('ADMIN') or hasRole('CAJERO') or hasRole('CONTADOR')")
    public ResponseEntity<Long> countTodayOrders() {
        Long count = orderService.countTodayOrders();
        return ResponseEntity.ok(count);
    }
    
    @GetMapping("/sales/today")
    @PreAuthorize("hasRole('ADMIN') or hasRole('CAJERO') or hasRole('CONTADOR')")
    public ResponseEntity<BigDecimal> getTodayTotalSales() {
        BigDecimal totalSales = orderService.getTodayTotalSales();
        return ResponseEntity.ok(totalSales);
    }
}