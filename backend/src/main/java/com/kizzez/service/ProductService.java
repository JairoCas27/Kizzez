package com.kizzez.service;

import com.kizzez.dto.ProductDto;
import com.kizzez.entity.Category;
import com.kizzez.entity.Product;
import com.kizzez.exception.ResourceNotFoundException;
import com.kizzez.repository.CategoryRepository;
import com.kizzez.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProductService {
    
    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    
    public List<ProductDto> getAllProducts() {
        return productRepository.findAll().stream()
            .map(this::convertToDto)
            .collect(Collectors.toList());
    }
    
    public Page<ProductDto> getAllProducts(Pageable pageable) {
        return productRepository.findAllByOrderByCreatedAtDesc(pageable)
            .map(this::convertToDto);
    }
    
    public List<ProductDto> getAvailableProducts() {
        return productRepository.findByIsAvailableTrue().stream()
            .map(this::convertToDto)
            .collect(Collectors.toList());
    }
    
    public Page<ProductDto> getAvailableProducts(Pageable pageable) {
        return productRepository.findByIsAvailableTrueOrderByCreatedAtDesc(pageable)
            .map(this::convertToDto);
    }
    
    public ProductDto getProductById(Long id) {
        Product product = productRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
        return convertToDto(product);
    }
    
    public ProductDto createProduct(ProductDto productDto) {
        Product product = new Product();
        product.setName(productDto.getName());
        product.setDescription(productDto.getDescription());
        product.setPrice(productDto.getPrice());
        product.setImageUrl(productDto.getImageUrl());
        product.setIsAvailable(productDto.getIsAvailable());
        product.setStockQuantity(productDto.getStockQuantity());
        
        Category category = categoryRepository.findById(productDto.getCategoryId())
            .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + productDto.getCategoryId()));
        product.setCategory(category);
        
        Product savedProduct = productRepository.save(product);
        return convertToDto(savedProduct);
    }
    
    public ProductDto updateProduct(Long id, ProductDto productDto) {
        Product product = productRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
        
        product.setName(productDto.getName());
        product.setDescription(productDto.getDescription());
        product.setPrice(productDto.getPrice());
        product.setImageUrl(productDto.getImageUrl());
        product.setIsAvailable(productDto.getIsAvailable());
        product.setStockQuantity(productDto.getStockQuantity());
        
        if (productDto.getCategoryId() != null) {
            Category category = categoryRepository.findById(productDto.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + productDto.getCategoryId()));
            product.setCategory(category);
        }
        
        Product updatedProduct = productRepository.save(product);
        return convertToDto(updatedProduct);
    }
    
    public void deleteProduct(Long id) {
        if (!productRepository.existsById(id)) {
            throw new ResourceNotFoundException("Product not found with id: " + id);
        }
        productRepository.deleteById(id);
    }
    
    public List<ProductDto> getProductsByCategory(Integer categoryId) {
        return productRepository.findByCategoryIdAndIsAvailableTrue(categoryId).stream()
            .map(this::convertToDto)
            .collect(Collectors.toList());
    }
    
    public Page<ProductDto> getProductsByCategory(Integer categoryId, Pageable pageable) {
        return productRepository.findByCategoryId(categoryId, pageable)
            .map(this::convertToDto);
    }
    
    public List<ProductDto> searchProducts(String search) {
        List<Product> byName = productRepository.findByIsAvailableTrueAndNameContainingIgnoreCase(search);
        List<Product> byDescription = productRepository.findByIsAvailableTrueAndDescriptionContainingIgnoreCase(search);
        
        Set<Product> combined = new HashSet<>();
        combined.addAll(byName);
        combined.addAll(byDescription);
        
        return combined.stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }
    
    public List<ProductDto> getProductsByPriceRange(BigDecimal minPrice, BigDecimal maxPrice) {
        return productRepository.findByIsAvailableTrueAndPriceBetween(minPrice, maxPrice).stream()
            .map(this::convertToDto)
            .collect(Collectors.toList());
    }
    
    public long countAvailableProducts() {
        return productRepository.countByIsAvailableTrue();
    }
    
    public void updateStock(Long productId, int quantity) {
        Product product = productRepository.findById(productId)
            .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + productId));
        
        product.setStockQuantity(product.getStockQuantity() + quantity);
        productRepository.save(product);
    }
    
    private ProductDto convertToDto(Product product) {
        ProductDto dto = new ProductDto();
        dto.setId(product.getId());
        dto.setName(product.getName());
        dto.setDescription(product.getDescription());
        dto.setPrice(product.getPrice());
        dto.setCategoryId(product.getCategory().getId());
        dto.setCategoryName(product.getCategory().getName());
        dto.setImageUrl(product.getImageUrl());
        dto.setIsAvailable(product.getIsAvailable());
        dto.setStockQuantity(product.getStockQuantity());
        return dto;
    }
}