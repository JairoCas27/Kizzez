package com.kizzez.repository;

import com.kizzez.entity.OrderItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {
    
    List<OrderItem> findByOrderId(Long orderId);
    
    @Query("SELECT oi FROM OrderItem oi JOIN oi.order o WHERE o.status = 'COMPLETED' AND oi.product.id = :productId")
    List<OrderItem> findSoldItemsByProductId(@Param("productId") Long productId);
    
    @Query("SELECT SUM(oi.quantity) FROM OrderItem oi JOIN oi.order o WHERE o.status = 'COMPLETED' AND oi.product.id = :productId")
    Integer getTotalSoldQuantityByProductId(@Param("productId") Long productId);
}