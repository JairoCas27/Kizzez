package com.kizzez.service;

import com.kizzez.dto.AuthRequest;
import com.kizzez.dto.AuthResponse;
import com.kizzez.dto.RegisterRequest;
import com.kizzez.dto.UserDto;
import com.kizzez.entity.Role;
import com.kizzez.entity.User;
import com.kizzez.repository.RoleRepository;
import com.kizzez.repository.UserRepository;
import com.kizzez.security.JwtTokenProvider;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Collections;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AuthService {
    
    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider jwtTokenProvider;
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    
    public AuthResponse login(AuthRequest authRequest) {
        Authentication authentication = authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(
                authRequest.getUsername(),
                authRequest.getPassword()
            )
        );
        
        SecurityContextHolder.getContext().setAuthentication(authentication);
        
        User user = userRepository.findByUsername(authRequest.getUsername())
            .orElseThrow(() -> new RuntimeException("User not found"));
        
        String token = jwtTokenProvider.generateToken(authentication);
        
        // Convertir User a UserDto para incluirlo en la respuesta
        UserDto userDto = convertToUserDto(user);
        
        return AuthResponse.builder()
            .token(token)
            .username(user.getUsername())
            .email(user.getEmail())
            .role(user.getRole().getName())
            .permissions(getUserPermissions(user.getRole().getName()))
            .userId(user.getId())  // NUEVO: Incluir el ID del usuario
            .user(userDto)         // NUEVO: Incluir el objeto user completo
            .build();
    }
    
    public AuthResponse register(RegisterRequest registerRequest) {
        if (userRepository.existsByUsername(registerRequest.getUsername())) {
            throw new RuntimeException("Username already exists");
        }
        
        if (userRepository.existsByEmail(registerRequest.getEmail())) {
            throw new RuntimeException("Email already exists");
        }
        
        User user = new User();
        user.setUsername(registerRequest.getUsername());
        user.setEmail(registerRequest.getEmail());
        user.setPassword(passwordEncoder.encode(registerRequest.getPassword()));
        user.setFirstName(registerRequest.getFirstName());
        user.setLastName(registerRequest.getLastName());
        user.setDni(registerRequest.getDni());
        user.setPhone(registerRequest.getPhone());
        
        Role clientRole = roleRepository.findByName("CLIENTE")
            .orElseThrow(() -> new RuntimeException("Default role not found"));
        user.setRole(clientRole);
        
        User savedUser = userRepository.save(user);
        
        // TEMPORAL: No generar token hasta que se arregle JWT
        // String token = jwtTokenProvider.generateToken(authentication);
        String token = "temp-token-until-jwt-fixed"; // Token temporal
        
        UserDto userDto = convertToUserDto(savedUser);
        
        return AuthResponse.builder()
            .token(token)
            .username(savedUser.getUsername())
            .email(savedUser.getEmail())
            .role(savedUser.getRole().getName())
            .permissions(getUserPermissions(savedUser.getRole().getName()))
            .userId(savedUser.getId())
            .user(userDto)
            .build();
    }
    
    private List<String> getUserPermissions(String roleName) {
        switch (roleName) {
            case "ADMIN":
                return List.of("READ", "WRITE", "DELETE", "MANAGE_USERS", "MANAGE_PRODUCTS", "MANAGE_ORDERS", "VIEW_DASHBOARD", "MANAGE_RESERVATIONS");
            case "CAJERO":
                return List.of("READ", "CREATE_ORDERS", "VIEW_ORDERS", "MANAGE_CASH_REGISTER");
            case "CONTADOR":
                return List.of("READ", "VIEW_DASHBOARD", "VIEW_REPORTS", "VIEW_FINANCIAL_DATA");
            case "CLIENTE":
                return List.of("READ", "CREATE_ORDERS", "VIEW_OWN_ORDERS", "CREATE_RESERVATIONS");
            default:
                return Collections.emptyList();
        }
    }
    
    // NUEVO: Método para convertir User a UserDto
    private UserDto convertToUserDto(User user) {
        UserDto userDto = new UserDto();
        userDto.setId(user.getId());
        userDto.setUsername(user.getUsername());
        userDto.setEmail(user.getEmail());
        userDto.setFirstName(user.getFirstName());
        userDto.setLastName(user.getLastName());
        userDto.setDni(user.getDni());
        userDto.setPhone(user.getPhone());
        userDto.setRole(user.getRole().getName());
        userDto.setIsActive(user.getIsActive());
        return userDto;
    }
}