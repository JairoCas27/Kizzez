package com.kizzez.repository;

import com.kizzez.entity.ActivityLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface ActivityLogRepository extends JpaRepository<ActivityLog, Long> {
    
    List<ActivityLog> findAllByOrderByCreatedAtDesc();
    
    List<ActivityLog> findByUserNameOrderByCreatedAtDesc(String userName);
    
    List<ActivityLog> findByActionOrderByCreatedAtDesc(String action);
    
    @Modifying
    @Query("DELETE FROM ActivityLog a WHERE a.createdAt < :date")
    void deleteByCreatedAtBefore(LocalDateTime date);
    
    @Query("SELECT COUNT(a) FROM ActivityLog a WHERE a.createdAt >= :startDate AND a.createdAt <= :endDate")
    Long countByDateRange(LocalDateTime startDate, LocalDateTime endDate);
}