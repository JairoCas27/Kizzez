package com.kizzez.repository;

import com.kizzez.entity.Category;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CategoryRepository extends JpaRepository<Category, Integer> {
    
    List<Category> findByIsActiveTrue();
    
    List<Category> findByIsActiveTrueOrderByName();
    
    boolean existsByName(String name);

    Optional<Category> findByName(String name);
}