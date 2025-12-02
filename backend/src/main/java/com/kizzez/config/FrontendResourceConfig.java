package com.kizzez.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.core.io.UrlResource;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;
import java.io.File;
import java.net.MalformedURLException;

@Configuration
public class FrontendResourceConfig implements WebMvcConfigurer {
    
    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        try {
            File frontendDir = new File("../frontend");
            
            if (!frontendDir.exists()) {
                String currentDir = System.getProperty("user.dir");
                frontendDir = new File(currentDir, "../frontend");
                
                if (!frontendDir.exists()) {
                    System.err.println("❌ ERROR: No se encuentra el directorio frontend");
                    System.err.println("Buscando en: " + frontendDir.getAbsolutePath());
                    return;
                }
            }
            
            String frontendPath = frontendDir.getAbsolutePath();
            System.out.println("✅ Encontrado frontend en: " + frontendPath);
            
            String urlPath = frontendDir.toURI().toURL().toString();
            System.out.println("🚀 URL de recursos: " + urlPath);

            registry.addResourceHandler("/*.html")
                    .addResourceLocations(urlPath + "/");
            
            registry.addResourceHandler("/src/**")
                    .addResourceLocations(urlPath + "/src/");
            
            registry.addResourceHandler("/css/**")
                    .addResourceLocations(urlPath + "/src/css/");
            
            registry.addResourceHandler("/js/**")
                    .addResourceLocations(urlPath + "/src/js/");
            
            registry.addResourceHandler("/img/**")
                    .addResourceLocations(urlPath + "/src/img/");
            
            registry.addResourceHandler("/")
                    .addResourceLocations(urlPath + "/index.html");
            
        } catch (MalformedURLException e) {
            System.err.println("❌ Error creando URL: " + e.getMessage());
        }
    }
}