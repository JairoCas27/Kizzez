package com.kizzez.service;

import lombok.RequiredArgsConstructor;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.thymeleaf.TemplateEngine;
import org.thymeleaf.context.Context;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.springframework.core.io.ByteArrayResource;

@Service
@RequiredArgsConstructor
public class EmailServiceImpl implements EmailService {
    
    private final JavaMailSender mailSender;
    private final TemplateEngine templateEngine;
    
    @Async
    @Override
    public void sendPasswordResetEmail(String to, String token, String username) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            
            helper.setTo(to);
            helper.setSubject("🔐 Restablecer contraseña - Kizzez Café");
            
            Context context = new Context();
            context.setVariable("username", username);
            context.setVariable("token", token);
            context.setVariable("supportEmail", "soporte@kizzez.com");
            
            String htmlContent = templateEngine.process("email/password-reset-email", context);
            helper.setText(htmlContent, true);
            
            mailSender.send(message);
            System.out.println("✅ Email de recuperación enviado a: " + to);
            
        } catch (MessagingException e) {
            System.err.println("❌ Error enviando email a: " + to);
            e.printStackTrace();
            throw new RuntimeException("Error sending email: " + e.getMessage(), e);
        }
    }
    
    @Async
    @Override
    public void sendPasswordResetSuccessEmail(String to, String username) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            
            helper.setTo(to);
            helper.setSubject("✅ Contraseña actualizada - Kizzez Café");
            
            Context context = new Context();
            context.setVariable("username", username);
            context.setVariable("supportEmail", "soporte@kizzez.com");
            
            String htmlContent = templateEngine.process("email/password-reset-success-email", context);
            helper.setText(htmlContent, true);
            
            mailSender.send(message);
            System.out.println("✅ Email de confirmación enviado a: " + to);
            
        } catch (MessagingException e) {
            System.err.println("❌ Error enviando email de confirmación a: " + to);
            e.printStackTrace();
            throw new RuntimeException("Error sending confirmation email: " + e.getMessage(), e);
        }
    }
    
    @Async
    @Override
    public void sendBoletaEmail(String to, byte[] boletaPdf, String orderNumber) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            
            helper.setTo(to);
            helper.setSubject("Kizzez Café - Boleta de Compra #" + orderNumber);
            
            // Cuerpo del email
            String htmlContent = crearContenidoEmailBoleta(orderNumber);
            helper.setText(htmlContent, true);
            
            // Adjuntar boleta PDF
            if (boletaPdf != null && boletaPdf.length > 0) {
                helper.addAttachment("boleta_" + orderNumber + ".pdf", new ByteArrayResource(boletaPdf));
            }
            
            mailSender.send(message);
            System.out.println("✅ Boleta enviada por correo a: " + to);
            
        } catch (MessagingException e) {
            System.err.println("❌ Error enviando boleta por correo a: " + to);
            e.printStackTrace();
            throw new RuntimeException("Error sending boleta email: " + e.getMessage(), e);
        }
    }
    
    private String crearContenidoEmailBoleta(String orderNumber) {
        try {
            Context context = new Context();
            context.setVariable("orderNumber", orderNumber);
            context.setVariable("fecha", java.time.LocalDate.now().toString());
            
            return templateEngine.process("email/boleta-email", context);
        } catch (Exception e) {
            // Fallback si el template no existe
            return crearContenidoEmailBoletaFallback(orderNumber);
        }
    }
    
    private String crearContenidoEmailBoletaFallback(String orderNumber) {
        return "<!DOCTYPE html>" +
               "<html>" +
               "<head><meta charset='UTF-8'><title>Boleta Kizzez Café</title></head>" +
               "<body>" +
               "<h1>Kizzez Café</h1>" +
               "<h2>¡Gracias por tu compra!</h2>" +
               "<p>Adjuntamos tu boleta electrónica para la orden <strong>" + orderNumber + "</strong></p>" +
               "<p>Fecha: " + java.time.LocalDate.now() + "</p>" +
               "<p>Guarda esta boleta para cualquier consulta o reclamo.</p>" +
               "<hr>" +
               "<p><strong>Contacto:</strong></p>" +
               "<ul>" +
               "<li>📧 info@kizzez.com</li>" +
               "<li>📞 +51 954 651 321</li>" +
               "<li>📍 Av. Principal 123, Los Olivos - Lima</li>" +
               "</ul>" +
               "</body>" +
               "</html>";
    }
}