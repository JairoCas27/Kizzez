package com.kizzez.repository;

import com.kizzez.entity.Category;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional; // <-- importar Optional

@Repository
public interface CategoryRepository extends JpaRepository<Category, Integer> {
    
    List<Category> findByIsActiveTrue();
    
    @Query("SELECT c FROM Category c WHERE c.isActive = true ORDER BY c.name")
    List<Category> findAllActiveOrderByName();
    
    boolean existsByName(String name);

    // Añade este método para que DataInitializer pueda llamarlo
    Optional<Category> findByName(String name);
}
