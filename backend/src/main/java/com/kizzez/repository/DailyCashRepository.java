package com.kizzez.repository;

import com.kizzez.entity.DailyCash;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface DailyCashRepository extends JpaRepository<DailyCash, Long> {
    
    Optional<DailyCash> findByDate(LocalDate date);
    
    Optional<DailyCash> findByDateAndStatus(LocalDate date, String status);
    
    List<DailyCash> findByDateBetween(LocalDate startDate, LocalDate endDate);
    
    List<DailyCash> findByStatus(String status);
}