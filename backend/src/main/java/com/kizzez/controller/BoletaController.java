package com.kizzez.controller;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.beans.factory.annotation.Autowired;
import com.kizzez.service.BoletaService;

@RestController
@RequestMapping("/api/boletas")
public class BoletaController {
    
    private final BoletaService boletaService;
    
    @Autowired
    public BoletaController(BoletaService boletaService) {
        this.boletaService = boletaService;
    }
    
    @GetMapping("/orden/{orderId}")
    public ResponseEntity<byte[]> descargarBoleta(@PathVariable Long orderId) {
        try {
            byte[] pdfBytes = boletaService.generarBoletaPdf(orderId);
            
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_PDF);
            headers.setContentDispositionFormData("attachment", 
                "boleta_" + orderId + ".pdf");
            headers.setCacheControl("must-revalidate, post-check=0, pre-check=0");
            
            return new ResponseEntity<>(pdfBytes, headers, HttpStatus.OK);
            
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    @GetMapping("/orden/{orderId}/ver")
    public ResponseEntity<byte[]> verBoleta(@PathVariable Long orderId) {
        try {
            byte[] pdfBytes = boletaService.generarBoletaPdf(orderId);
            
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_PDF);
            headers.setContentDispositionFormData("inline", 
                "boleta_" + orderId + ".pdf");
            
            return new ResponseEntity<>(pdfBytes, headers, HttpStatus.OK);
            
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
}