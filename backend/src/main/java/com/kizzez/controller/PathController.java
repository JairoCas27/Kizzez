package com.kizzez.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import jakarta.servlet.http.HttpServletRequest;  // PARA Spring Boot 3.x
import java.io.File;

@RestController
public class PathController {
    
    @GetMapping("/path-info")
    public String pathInfo(HttpServletRequest request) {
        StringBuilder sb = new StringBuilder();
        sb.append("<h1>Información de Rutas</h1>");
        
        // Tu código aquí...
        return sb.toString();
    }
}