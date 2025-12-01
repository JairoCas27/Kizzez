package com.kizzez.service;

import com.kizzez.dto.ActivityLogDto;
import com.kizzez.entity.ActivityLog;
import com.kizzez.repository.ActivityLogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ActivityLogService {
    
    private final ActivityLogRepository activityLogRepository;
    
    public ActivityLogDto logActivity(String action, String userName, String details, String entityType, Long entityId, String ipAddress) {
        ActivityLog activityLog = new ActivityLog();
        activityLog.setAction(action);
        activityLog.setUserName(userName);
        activityLog.setDetails(details);
        activityLog.setEntityType(entityType);
        activityLog.setEntityId(entityId);
        activityLog.setIpAddress(ipAddress);
        
        ActivityLog saved = activityLogRepository.save(activityLog);
        return convertToDto(saved);
    }
    
    public List<ActivityLogDto> getAllActivityLogs() {
        return activityLogRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }
    
    public List<ActivityLogDto> getActivityLogsByUser(String userName) {
        return activityLogRepository.findByUserNameOrderByCreatedAtDesc(userName)
                .stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }
    
    public void clearOldLogs(int daysToKeep) {
        LocalDateTime cutoffDate = LocalDateTime.now().minusDays(daysToKeep);
        activityLogRepository.deleteByCreatedAtBefore(cutoffDate);
    }
    
    public void clearAllLogs() {
        activityLogRepository.deleteAll();
    }
    
    public Long getActivityCount() {
        return activityLogRepository.count();
    }
    
    public Long countByDateRange(LocalDateTime startDate, LocalDateTime endDate) {
        return activityLogRepository.countByCreatedAtBetween(startDate, endDate);
    }
    
    private ActivityLogDto convertToDto(ActivityLog activityLog) {
        ActivityLogDto dto = new ActivityLogDto();
        dto.setId(activityLog.getId());
        dto.setAction(activityLog.getAction());
        dto.setUserName(activityLog.getUserName());
        dto.setDetails(activityLog.getDetails());
        dto.setEntityType(activityLog.getEntityType());
        dto.setEntityId(activityLog.getEntityId());
        dto.setIpAddress(activityLog.getIpAddress());
        dto.setCreatedAt(activityLog.getCreatedAt());
        return dto;
    }
}