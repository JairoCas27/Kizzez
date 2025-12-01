package com.kizzez.controller;

import com.kizzez.dto.ActivityLogDto;
import com.kizzez.service.ActivityLogService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/activity")
@CrossOrigin(origins = "*", maxAge = 3600)
@RequiredArgsConstructor
public class ActivityController {
    
    private final ActivityLogService activityLogService;
    
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<ActivityLogDto>> getActivityLog() {
        List<ActivityLogDto> activityLogs = activityLogService.getAllActivityLogs();
        return ResponseEntity.ok(activityLogs);
    }
    
    @GetMapping("/user/{username}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<ActivityLogDto>> getActivityLogByUser(@PathVariable String username) {
        List<ActivityLogDto> activityLogs = activityLogService.getActivityLogsByUser(username);
        return ResponseEntity.ok(activityLogs);
    }
    
    @DeleteMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> clearActivityLog() {
        activityLogService.clearAllLogs();
        return ResponseEntity.noContent().build();
    }
    
    @DeleteMapping("/old/{days}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> clearOldActivityLogs(@PathVariable int days) {
        activityLogService.clearOldLogs(days);
        return ResponseEntity.noContent().build();
    }
    
    @GetMapping("/count")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Long>> getActivityCount() {
        Long count = activityLogService.getActivityCount();
        return ResponseEntity.ok(Map.of("count", count));
    }
    
    @PostMapping("/log")
    public ResponseEntity<ActivityLogDto> logActivity(
            @RequestParam String action,
            @RequestParam String userName,
            @RequestParam String details,
            @RequestParam(required = false) String entityType,
            @RequestParam(required = false) Long entityId,
            @RequestParam(required = false) String ipAddress) {
        
        ActivityLogDto loggedActivity = activityLogService.logActivity(
            action, userName, details, entityType, entityId, ipAddress);
        return ResponseEntity.ok(loggedActivity);
    }
}