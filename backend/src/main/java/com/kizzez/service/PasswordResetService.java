package com.kizzez.service;

import com.kizzez.entity.PasswordResetToken;
import com.kizzez.entity.User;
import com.kizzez.exception.ResourceNotFoundException;
import com.kizzez.repository.PasswordResetTokenRepository;
import com.kizzez.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PasswordResetService {
    
    private final UserRepository userRepository;
    private final PasswordResetTokenRepository tokenRepository;
    private final EmailService emailService;
    private final PasswordEncoder passwordEncoder;
    
    private static final int TOKEN_EXPIRY_MINUTES = 5;
    
    @Transactional
    public void requestPasswordReset(String email) {
        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado con email: " + email));
        
        // Invalidar tokens previos
        List<PasswordResetToken> userTokens = tokenRepository.findByUser(user);
        userTokens.forEach(token -> token.setUsed(true));
        tokenRepository.saveAll(userTokens);
        
        // Crear nuevo token
        String token = generateUniqueToken();
        PasswordResetToken resetToken = new PasswordResetToken();
        resetToken.setToken(token);
        resetToken.setUser(user);
        resetToken.setExpiryDate(LocalDateTime.now().plusMinutes(TOKEN_EXPIRY_MINUTES));
        resetToken.setUsed(false);
        
        tokenRepository.save(resetToken);
        
        // Enviar email
        emailService.sendPasswordResetEmail(user.getEmail(), token, user.getUsername());
    }
    
    @Transactional
    public void resetPassword(String token, String newPassword) {
        PasswordResetToken resetToken = tokenRepository.findByTokenAndUsedFalse(token)
            .orElseThrow(() -> new RuntimeException("Token inválido o ya utilizado"));
        
        if (resetToken.isExpired()) {
            throw new RuntimeException("El token ha expirado");
        }
        
        User user = resetToken.getUser();
        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);
        
        resetToken.setUsed(true);
        tokenRepository.save(resetToken);
        
        emailService.sendPasswordResetSuccessEmail(user.getEmail(), user.getUsername());
    }
    
    public boolean validateToken(String token) {
        Optional<PasswordResetToken> resetToken = tokenRepository.findByTokenAndUsedFalse(token);
        return resetToken.map(t -> !t.isExpired()).orElse(false);
    }
    
    private String generateUniqueToken() {
        return UUID.randomUUID().toString().replace("-", "").substring(0, 8).toUpperCase();
    }
    
    @Scheduled(cron = "0 0 * * * *")
    @Transactional
    public void cleanupExpiredTokens() {
        tokenRepository.deleteByExpiryDateBefore(LocalDateTime.now());
    }
}