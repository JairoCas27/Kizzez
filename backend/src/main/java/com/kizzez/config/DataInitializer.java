package com.kizzez.config;

import com.kizzez.entity.Category;
import com.kizzez.entity.Product;
import com.kizzez.entity.Role;
import com.kizzez.entity.User;
import com.kizzez.repository.CategoryRepository;
import com.kizzez.repository.ProductRepository;
import com.kizzez.repository.RoleRepository;
import com.kizzez.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.math.BigDecimal;

@Configuration
@RequiredArgsConstructor
public class DataInitializer {
    
    private final RoleRepository roleRepository;
    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;
    private final PasswordEncoder passwordEncoder;
    
    @Bean
    CommandLineRunner initData() {
        return args -> {
            // Initialize roles if they don't exist
            if (roleRepository.count() == 0) {
                Role adminRole = new Role();
                adminRole.setName("ADMIN");
                adminRole.setDescription("Administrador del sistema");
                roleRepository.save(adminRole);
                
                Role cajeroRole = new Role();
                cajeroRole.setName("CAJERO");
                cajeroRole.setDescription("Personal de caja");
                roleRepository.save(cajeroRole);
                
                Role contadorRole = new Role();
                contadorRole.setName("CONTADOR");
                contadorRole.setDescription("Personal contable");
                roleRepository.save(contadorRole);
                
                Role clientRole = new Role();
                clientRole.setName("CLIENTE");
                clientRole.setDescription("Cliente del restaurante");
                roleRepository.save(clientRole);
            }
            
            // Create admin user if doesn't exist
            if (!userRepository.existsByUsername("admin")) {
                User admin = new User();
                admin.setUsername("admin");
                admin.setEmail("admin@kizzez.com");
                admin.setPassword(passwordEncoder.encode("admin123"));
                admin.setFirstName("Administrador");
                admin.setLastName("Kizzez");
                admin.setRole(roleRepository.findByName("ADMIN").orElseThrow());
                admin.setIsActive(true);
                userRepository.save(admin);
            }
            
            // Create sample categories if they don't exist
            if (categoryRepository.count() == 0) {
                Category coffeeCategory = new Category();
                coffeeCategory.setName("Cafés");
                coffeeCategory.setDescription("Variedad de cafés artesanales");
                coffeeCategory.setIsActive(true);
                categoryRepository.save(coffeeCategory);
                
                Category pastryCategory = new Category();
                pastryCategory.setName("Repostería");
                pastryCategory.setDescription("Pasteles, tartas y postres");
                pastryCategory.setIsActive(true);
                categoryRepository.save(pastryCategory);
                
                Category sandwichCategory = new Category();
                sandwichCategory.setName("Sandwiches");
                sandwichCategory.setDescription("Sandwiches y paninis");
                sandwichCategory.setIsActive(true);
                categoryRepository.save(sandwichCategory);
                
                Category beverageCategory = new Category();
                beverageCategory.setName("Bebidas");
                beverageCategory.setDescription("Jugos, tés y refrescos");
                beverageCategory.setIsActive(true);
                categoryRepository.save(beverageCategory);
            }
            
            // Create sample products if they don't exist
            if (productRepository.count() == 0) {
                Category coffeeCategory = categoryRepository.findByName("Cafés").orElseThrow();
                Category pastryCategory = categoryRepository.findByName("Repostería").orElseThrow();
                Category sandwichCategory = categoryRepository.findByName("Sandwiches").orElseThrow();
                
                // Coffee products
                Product espresso = new Product();
                espresso.setName("Espresso");
                espresso.setDescription("Café espresso tradicional, intenso y aromático");
                espresso.setPrice(new BigDecimal("8.50"));
                espresso.setCategory(coffeeCategory);
                espresso.setIsAvailable(true);
                espresso.setStockQuantity(100);
                productRepository.save(espresso);
                
                Product cappuccino = new Product();
                cappuccino.setName("Cappuccino");
                cappuccino.setDescription("Espresso con leche vaporizada y espuma");
                cappuccino.setPrice(new BigDecimal("12.00"));
                cappuccino.setCategory(coffeeCategory);
                cappuccino.setIsAvailable(true);
                cappuccino.setStockQuantity(100);
                productRepository.save(cappuccino);
                
                Product latte = new Product();
                latte.setName("Latte");
                latte.setDescription("Espresso con leche vaporizada");
                latte.setPrice(new BigDecimal("14.00"));
                latte.setCategory(coffeeCategory);
                latte.setIsAvailable(true);
                latte.setStockQuantity(100);
                productRepository.save(latte);
                
                // Pastry products
                Product chocolateCake = new Product();
                chocolateCake.setName("Torta de Chocolate");
                chocolateCake.setDescription("Torta de chocolate con ganache");
                chocolateCake.setPrice(new BigDecimal("18.00"));
                chocolateCake.setCategory(pastryCategory);
                chocolateCake.setIsAvailable(true);
                chocolateCake.setStockQuantity(20);
                productRepository.save(chocolateCake);
                
                Product cheesecake = new Product();
                cheesecake.setName("Cheesecake");
                cheesecake.setDescription("Cheesecake de frutas del bosque");
                cheesecake.setPrice(new BigDecimal("22.00"));
                cheesecake.setCategory(pastryCategory);
                cheesecake.setIsAvailable(true);
                cheesecake.setStockQuantity(15);
                productRepository.save(cheesecake);
                
                // Sandwich products
                Product clubSandwich = new Product();
                clubSandwich.setName("Club Sandwich");
                clubSandwich.setDescription("Sandwich triple con pollo, tocino y verduras");
                clubSandwich.setPrice(new BigDecimal("16.00"));
                clubSandwich.setCategory(sandwichCategory);
                clubSandwich.setIsAvailable(true);
                clubSandwich.setStockQuantity(30);
                productRepository.save(clubSandwich);
                
                Product panini = new Product();
                panini.setName("Panini de Pollo");
                panini.setDescription("Panini caliente con pollo y queso");
                panini.setPrice(new BigDecimal("14.50"));
                panini.setCategory(sandwichCategory);
                panini.setIsAvailable(true);
                panini.setStockQuantity(25);
                productRepository.save(panini);
            }
        };
    }
}