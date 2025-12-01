package com.kizzez.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ActivityLogDto {
    private Long id;
    private String userName;
    private String action;
    private String details;
    private String entityType;
    private Long entityId;
    private String ipAddress;
    private LocalDateTime createdAt;
}