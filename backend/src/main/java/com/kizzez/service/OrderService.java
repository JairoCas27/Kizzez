package com.kizzez.service;

import com.kizzez.dto.OrderDto;
import com.kizzez.dto.OrderItemDto;
import com.kizzez.entity.Order;
import com.kizzez.entity.OrderItem;
import com.kizzez.entity.Product;
import com.kizzez.entity.User;
import com.kizzez.exception.ResourceNotFoundException;
import com.kizzez.repository.OrderRepository;
import com.kizzez.repository.OrderItemRepository;
import com.kizzez.repository.ProductRepository;
import com.kizzez.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;
import java.util.ArrayList;

@Service
@RequiredArgsConstructor
@Slf4j
public class OrderService {
    
    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final EmailService emailService;
    private final BoletaService boletaService;
    
    @Transactional
    public OrderDto createOrder(OrderDto orderDto) {
        log.info("🎯 Iniciando creación de orden para: {}", orderDto.getCustomerName());
        log.info("📦 Items en la orden: {}", orderDto.getOrderItems().size());
        log.info("💰 Estado de la orden: {}", orderDto.getStatus());
        log.info("💳 Método de pago: {}", orderDto.getPaymentMethod());
        
        try {
            // Crear la orden
            Order order = new Order();
            order.setCustomerName(orderDto.getCustomerName());
            order.setCustomerDni(orderDto.getCustomerDni());
            order.setCustomerEmail(orderDto.getCustomerEmail());
            order.setCustomerPhone(orderDto.getCustomerPhone());
            order.setPaymentMethod(orderDto.getPaymentMethod());
            
            // ✅ IMPORTANTE: Usar el estado que viene del DTO (PENDING para compras online)
            order.setStatus(orderDto.getStatus() != null ? orderDto.getStatus() : "COMPLETED");
            
            // Asignar usuario si existe
            if (orderDto.getUserId() != null) {
                User user = userRepository.findById(orderDto.getUserId()).orElse(null);
                order.setUser(user);
            }
            
            // Calcular totales y crear items
            BigDecimal subtotal = BigDecimal.ZERO;
            
            // Validar stock y crear items
            for (OrderItemDto itemDto : orderDto.getOrderItems()) {
                Product product = productRepository.findById(itemDto.getProductId())
                    .orElseThrow(() -> new ResourceNotFoundException("Product not found: " + itemDto.getProductId()));
                
                // Validar stock (pero NO actualizar stock para pedidos PENDING)
                if (product.getStockQuantity() < itemDto.getQuantity()) {
                    throw new RuntimeException("Stock insuficiente para: " + product.getName() + 
                        ". Stock disponible: " + product.getStockQuantity() + 
                        ", solicitado: " + itemDto.getQuantity());
                }
                
                OrderItem orderItem = new OrderItem();
                orderItem.setProduct(product);
                orderItem.setQuantity(itemDto.getQuantity());
                orderItem.setUnitPrice(itemDto.getUnitPrice());
                orderItem.setSubtotal(itemDto.getUnitPrice().multiply(BigDecimal.valueOf(itemDto.getQuantity())));
                
                order.addOrderItem(orderItem);
                
                subtotal = subtotal.add(orderItem.getSubtotal());
                
                log.info("📝 Producto procesado: {} x {} = S/ {}", 
                    product.getName(), itemDto.getQuantity(), orderItem.getSubtotal());
            }
            
            // Calcular IGV (18%)
            BigDecimal igv = subtotal.multiply(new BigDecimal("0.18"));
            BigDecimal total = subtotal.add(igv);
            
            order.setTotalAmount(total);
            order.setTaxAmount(igv);
            
            // Guardar la orden
            Order savedOrder = orderRepository.save(order);
            log.info("✅ Orden guardada en BD - ID: {}, Número: {}, Estado: {}", 
                savedOrder.getId(), savedOrder.getOrderNumber(), savedOrder.getStatus());
            
            // ✅ CORRECCIÓN: Solo actualizar stock si la orden está COMPLETED
            if ("COMPLETED".equals(savedOrder.getStatus())) {
                for (OrderItem orderItem : savedOrder.getOrderItems()) {
                    Product product = orderItem.getProduct();
                    product.setStockQuantity(product.getStockQuantity() - orderItem.getQuantity());
                    productRepository.save(product);
                    log.info("📦 Stock actualizado: {} - nuevo stock: {}", 
                        product.getName(), product.getStockQuantity());
                }
            } else {
                log.info("📦 Stock NO actualizado - Orden en estado: {}", savedOrder.getStatus());
            }
            
            log.info("💰 Total de orden: S/ {}", savedOrder.getTotalAmount());
            
            // Enviar boleta por correo si hay email (para cualquier estado)
            if (savedOrder.getCustomerEmail() != null && !savedOrder.getCustomerEmail().trim().isEmpty()) {
                try {
                    byte[] boletaPdf = boletaService.generarBoletaPdf(savedOrder.getId());
                    emailService.sendBoletaEmail(savedOrder.getCustomerEmail(), boletaPdf, savedOrder.getOrderNumber());
                    log.info("📧 Boleta enviada por correo a: {}", savedOrder.getCustomerEmail());
                } catch (Exception e) {
                    log.error("❌ Error enviando boleta por correo: {}", e.getMessage());
                    // No lanzar excepción para no revertir la transacción
                }
            }
            
            return convertToDto(savedOrder);
            
        } catch (Exception e) {
            log.error("❌ Error crítico creando orden: {}", e.getMessage(), e);
            throw new RuntimeException("Error al crear la orden: " + e.getMessage(), e);
        }
    }
    
    public List<OrderDto> getAllOrders() {
        return orderRepository.findAll().stream()
            .map(this::convertToDto)
            .collect(Collectors.toList());
    }
    
    public OrderDto getOrderById(Long id) {
        Order order = orderRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + id));
        return convertToDto(order);
    }
    
    public OrderDto getOrderByOrderNumber(String orderNumber) {
        Order order = orderRepository.findByOrderNumber(orderNumber)
            .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + orderNumber));
        return convertToDto(order);
    }
    
    public OrderDto updateOrderStatus(Long id, String status) {
        Order order = orderRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + id));
        order.setStatus(status);
        Order updatedOrder = orderRepository.save(order);
        return convertToDto(updatedOrder);
    }
    
    public List<OrderDto> getOrdersByUserId(Long userId) {
        return orderRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
            .map(this::convertToDto)
            .collect(Collectors.toList());
    }
    
    public List<OrderDto> getOrdersByStatus(String status) {
        return orderRepository.findByStatusOrderByCreatedAtDesc(status).stream()
            .map(this::convertToDto)
            .collect(Collectors.toList());
    }
    
    public List<OrderDto> getOrdersByDateRange(LocalDateTime startDate, LocalDateTime endDate) {
        return orderRepository.findByDateRange(startDate, endDate).stream()
            .map(this::convertToDto)
            .collect(Collectors.toList());
    }
    
    public BigDecimal getTotalSalesByDateRange(LocalDateTime startDate, LocalDateTime endDate) {
        return orderRepository.getTotalSalesByDateRange(startDate, endDate);
    }
    
    public Long countCompletedOrdersByDateRange(LocalDateTime startDate, LocalDateTime endDate) {
        return orderRepository.countCompletedOrdersByDateRange(startDate, endDate);
    }
    
    public Long countTodayOrders() {
        return orderRepository.countTodayOrders();
    }
    
    public BigDecimal getTodayTotalSales() {
        return orderRepository.getTodayTotalSales();
    }
    
    private OrderDto convertToDto(Order order) {
        OrderDto dto = new OrderDto();
        dto.setId(order.getId());
        dto.setOrderNumber(order.getOrderNumber());
        dto.setCustomerName(order.getCustomerName());
        dto.setCustomerDni(order.getCustomerDni());
        dto.setCustomerEmail(order.getCustomerEmail());
        dto.setCustomerPhone(order.getCustomerPhone());
        dto.setPaymentMethod(order.getPaymentMethod());
        dto.setTotalAmount(order.getTotalAmount());
        dto.setTaxAmount(order.getTaxAmount());
        dto.setStatus(order.getStatus());
        dto.setCreatedAt(order.getCreatedAt());
        
        if (order.getUser() != null) {
            dto.setUserId(order.getUser().getId());
            dto.setUsername(order.getUser().getUsername());
        }
        
        // Convertir OrderItems a DTOs
        List<OrderItemDto> itemDtos = order.getOrderItems().stream()
            .map(this::convertItemToDto)
            .collect(Collectors.toList());
        dto.setOrderItems(itemDtos);
        
        return dto;
    }
    
    private OrderItemDto convertItemToDto(OrderItem item) {
        OrderItemDto dto = new OrderItemDto();
        dto.setId(item.getId());
        dto.setProductId(item.getProduct().getId());
        dto.setProductName(item.getProduct().getName());
        dto.setUnitPrice(item.getUnitPrice());
        dto.setQuantity(item.getQuantity());
        dto.setSubtotal(item.getSubtotal());
        return dto;
    }
}