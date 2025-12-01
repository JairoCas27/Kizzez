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
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import java.util.stream.Collectors;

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
            Order order = new Order();
            order.setCustomerName(orderDto.getCustomerName());
            order.setCustomerDni(orderDto.getCustomerDni());
            order.setCustomerEmail(orderDto.getCustomerEmail());
            order.setCustomerPhone(orderDto.getCustomerPhone());
            order.setPaymentMethod(orderDto.getPaymentMethod());
            order.setStatus(orderDto.getStatus() != null ? orderDto.getStatus() : "COMPLETED");
            
            if (orderDto.getUserId() != null) {
                User user = userRepository.findById(orderDto.getUserId()).orElse(null);
                order.setUser(user);
            }
            
            BigDecimal subtotal = BigDecimal.ZERO;
            
            for (OrderItemDto itemDto : orderDto.getOrderItems()) {
                Product product = productRepository.findById(itemDto.getProductId())
                    .orElseThrow(() -> new ResourceNotFoundException("Product not found: " + itemDto.getProductId()));
                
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
            
            BigDecimal igv = subtotal.multiply(new BigDecimal("0.18"));
            BigDecimal total = subtotal.add(igv);
            
            order.setTotalAmount(total);
            order.setTaxAmount(igv);
            
            Order savedOrder = orderRepository.save(order);
            log.info("✅ Orden guardada en BD - ID: {}, Número: {}, Estado: {}", 
                savedOrder.getId(), savedOrder.getOrderNumber(), savedOrder.getStatus());
            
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
            
            if (savedOrder.getCustomerEmail() != null && !savedOrder.getCustomerEmail().trim().isEmpty()) {
                try {
                    byte[] boletaPdf = boletaService.generarBoletaPdf(savedOrder.getId());
                    emailService.sendBoletaEmail(savedOrder.getCustomerEmail(), boletaPdf, savedOrder.getOrderNumber());
                    log.info("📧 Boleta enviada por correo a: {}", savedOrder.getCustomerEmail());
                } catch (Exception e) {
                    log.error("❌ Error enviando boleta por correo: {}", e.getMessage());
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
        return orderRepository.findByCreatedAtBetweenOrderByCreatedAtDesc(startDate, endDate).stream()
            .map(this::convertToDto)
            .collect(Collectors.toList());
    }
    
    public BigDecimal getTotalSalesByDateRange(LocalDateTime startDate, LocalDateTime endDate) {
        List<Order> orders = orderRepository.findByCreatedAtBetweenAndStatus(startDate, endDate, "COMPLETED");
        return orders.stream()
            .map(Order::getTotalAmount)
            .reduce(BigDecimal.ZERO, BigDecimal::add);
    }
    
    public Long countCompletedOrdersByDateRange(LocalDateTime startDate, LocalDateTime endDate) {
        return orderRepository.countByCreatedAtBetweenAndStatus(startDate, endDate, "COMPLETED");
    }
    
    public Long countTodayOrders() {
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
    
    public Long countOrdersByStatus(String status) {
        return orderRepository.countByStatus(status);
    }
    
    public BigDecimal getTotalSalesByStatus(String status) {
        List<Order> orders = orderRepository.findByStatusOrderByCreatedAtDesc(status);
        return orders.stream()
            .map(Order::getTotalAmount)
            .reduce(BigDecimal.ZERO, BigDecimal::add);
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