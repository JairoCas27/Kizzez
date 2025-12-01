package com.kizzez.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AuthResponse {
    private String token;
    private String username;
    private String email;
    private String role;
    private List<String> permissions;
    private Long userId;  // NUEVO: Campo que espera el frontend
    private UserDto user; // NUEVO: Objeto user completo
}