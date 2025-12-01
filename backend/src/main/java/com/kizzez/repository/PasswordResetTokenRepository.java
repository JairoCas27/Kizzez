package com.kizzez.repository;

import com.kizzez.entity.PasswordResetToken;
import com.kizzez.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface PasswordResetTokenRepository extends JpaRepository<PasswordResetToken, Long> {
    
    Optional<PasswordResetToken> findByToken(String token);
    
    Optional<PasswordResetToken> findByTokenAndUsedFalse(String token);
    
    Optional<PasswordResetToken> findByUserAndUsedFalseAndExpiryDateAfter(User user, LocalDateTime date);
    
    List<PasswordResetToken> findByUserAndUsedFalse(User user);
    
    void deleteByExpiryDateBefore(LocalDateTime date);
    
    List<PasswordResetToken> findByUser(User user);
}