package com.kizzez.repository;

import com.kizzez.entity.ActivityLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface ActivityLogRepository extends JpaRepository<ActivityLog, Long> {
    
    List<ActivityLog> findAllByOrderByCreatedAtDesc();
    
    List<ActivityLog> findByUserNameOrderByCreatedAtDesc(String userName);
    
    List<ActivityLog> findByActionOrderByCreatedAtDesc(String action);
    
    void deleteByCreatedAtBefore(LocalDateTime date);
    
    Long countByCreatedAtBetween(LocalDateTime startDate, LocalDateTime endDate);
}