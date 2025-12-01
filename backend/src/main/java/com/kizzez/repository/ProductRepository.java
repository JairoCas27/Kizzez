package com.kizzez.repository;

import com.kizzez.entity.Product;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {
    
    List<Product> findByIsAvailableTrue();
    
    List<Product> findByCategoryIdAndIsAvailableTrue(Integer categoryId);
    
    List<Product> findByIsAvailableTrueAndNameContainingIgnoreCase(String name);
    
    List<Product> findByIsAvailableTrueAndDescriptionContainingIgnoreCase(String description);
    
    Page<Product> findByIsAvailableTrueOrderByCreatedAtDesc(Pageable pageable);
    
    Long countByIsAvailableTrue();
    
    Page<Product> findByCategoryId(Integer categoryId, Pageable pageable);
    
    List<Product> findByIsAvailableTrueAndPriceBetween(BigDecimal minPrice, BigDecimal maxPrice);
    
    Page<Product> findAllByOrderByCreatedAtDesc(Pageable pageable);
}