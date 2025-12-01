package com.kizzez.service;

public interface EmailService {
    void sendPasswordResetEmail(String to, String token, String username);
    void sendPasswordResetSuccessEmail(String to, String username);
    void sendBoletaEmail(String to, byte[] boletaPdf, String orderNumber);
    void sendWelcomeEmail(String to, String username); 
}