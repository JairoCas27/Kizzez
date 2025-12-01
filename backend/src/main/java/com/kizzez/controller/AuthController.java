package com.kizzez.controller;

import com.kizzez.dto.AuthRequest;
import com.kizzez.dto.AuthResponse;
import com.kizzez.dto.RegisterRequest;
import com.kizzez.dto.PasswordResetRequest;
import com.kizzez.dto.ResetPasswordRequest;
import com.kizzez.service.AuthService;
import com.kizzez.service.PasswordResetService;
import com.kizzez.service.EmailService; // NUEVO: Importar el servicio de email
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*", maxAge = 3600)
@RequiredArgsConstructor
public class AuthController {
    
    private final AuthService authService;
    private final PasswordResetService passwordResetService;
    private final EmailService emailService; // NUEVO: Inyectar el servicio de email
    
    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody AuthRequest authRequest) { // Cambiado para devolver ResponseEntity<?>
        try {
            AuthResponse authResponse = authService.login(authRequest);
            return ResponseEntity.ok(authResponse);
        } catch (RuntimeException e) {
            // Verificar el tipo de error para dar mensajes más específicos
            String errorMessage = e.getMessage().toLowerCase();
            Map<String, String> errorResponse;
            
            if (errorMessage.contains("usuario") || errorMessage.contains("username") || errorMessage.contains("no encontrado")) {
                errorResponse = Map.of("error", "Usuario incorrecto o no existe");
            } else if (errorMessage.contains("contraseña") || errorMessage.contains("password") || errorMessage.contains("incorrecta")) {
                errorResponse = Map.of("error", "Contraseña incorrecta");
            } else if (errorMessage.contains("inactivo") || errorMessage.contains("deshabilitado")) {
                errorResponse = Map.of("error", "Tu cuenta está deshabilitada");
            } else if (errorMessage.contains("bloqueado")) {
                errorResponse = Map.of("error", "Tu cuenta está bloqueada");
            } else {
                errorResponse = Map.of("error", "Error de autenticación: " + e.getMessage());
            }
            
            return ResponseEntity.status(401).body(errorResponse);
        }
    }
    
    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest registerRequest) {
        try {
            AuthResponse authResponse = authService.register(registerRequest);
            
            // NUEVO: Enviar email de bienvenida después del registro exitoso
            try {
                emailService.sendWelcomeEmail(
                    registerRequest.getEmail(), 
                    registerRequest.getUsername()
                );
                System.out.println("📧 Email de bienvenida enviado a: " + registerRequest.getEmail());
            } catch (Exception emailException) {
                // Loggear el error pero no fallar el registro
                System.err.println("⚠️ Error enviando email de bienvenida: " + emailException.getMessage());
                // No lanzamos la excepción para no interrumpir el registro
            }
            
            return ResponseEntity.ok(authResponse);
            
        } catch (RuntimeException e) {
            // Manejar errores de registro
            String errorMessage = e.getMessage().toLowerCase();
            Map<String, String> errorResponse;
            
            if (errorMessage.contains("usuario") && errorMessage.contains("existe")) {
                errorResponse = Map.of("error", "El nombre de usuario ya está en uso");
            } else if (errorMessage.contains("email") && errorMessage.contains("existe")) {
                errorResponse = Map.of("error", "El email ya está registrado");
            } else if (errorMessage.contains("dni") && errorMessage.contains("existe")) {
                errorResponse = Map.of("error", "El DNI ya está registrado");
            } else if (errorMessage.contains("inválido") || errorMessage.contains("válido")) {
                errorResponse = Map.of("error", "Datos de registro inválidos");
            } else {
                errorResponse = Map.of("error", "Error en el registro: " + e.getMessage());
            }
            
            return ResponseEntity.status(400).body(errorResponse);
        }
    }
    
    @GetMapping("/verify")
    public ResponseEntity<String> verifyToken() {
        return ResponseEntity.ok("Token is valid");
    }
    
    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(@Valid @RequestBody PasswordResetRequest request) {
        try {
            passwordResetService.requestPasswordReset(request.getEmail());
            return ResponseEntity.ok(Map.of("message", "Se ha enviado un token de recuperación a tu correo"));
        } catch (Exception e) {
            // Por seguridad, no revelar si el email existe o no
            return ResponseEntity.ok(Map.of("message", "Si el email existe, se ha enviado un token de recuperación"));
        }
    }
    
    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@Valid @RequestBody ResetPasswordRequest request) {
        try {
            if (!request.getNewPassword().equals(request.getConfirmPassword())) {
                return ResponseEntity.badRequest().body(Map.of("error", "Las contraseñas no coinciden"));
            }
            
            passwordResetService.resetPassword(request.getToken(), request.getNewPassword());
            return ResponseEntity.ok(Map.of("message", "Contraseña restablecida exitosamente"));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", "Error al restablecer la contraseña"));
        }
    }
    
    @GetMapping("/validate-reset-token/{token}")
    public ResponseEntity<?> validateResetToken(@PathVariable String token) {
        boolean isValid = passwordResetService.validateToken(token);
        if (isValid) {
            return ResponseEntity.ok(Map.of("valid", true));
        } else {
            return ResponseEntity.badRequest().body(Map.of("valid", false, "error", "Token inválido o expirado"));
        }
    }
}