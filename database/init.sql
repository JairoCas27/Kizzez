-- Kizzez Database Initialization Script
-- This script creates the basic database structure

-- Create extensions if they don't exist
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create roles table
CREATE TABLE IF NOT EXISTS roles (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) UNIQUE NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create users table
CREATE TABLE IF NOT EXISTS users (
    id BIGSERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    dni VARCHAR(20),
    phone VARCHAR(20),
    role_id INTEGER REFERENCES roles(id),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create categories table
CREATE TABLE IF NOT EXISTS categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    image_url VARCHAR(255),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create products table
CREATE TABLE IF NOT EXISTS products (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    category_id INTEGER REFERENCES categories(id),
    image_url VARCHAR(255),
    is_available BOOLEAN DEFAULT true,
    stock_quantity INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create orders table
CREATE TABLE IF NOT EXISTS orders (
    id BIGSERIAL PRIMARY KEY,
    order_number VARCHAR(50) UNIQUE NOT NULL,
    user_id BIGINT REFERENCES users(id),
    customer_name VARCHAR(100),
    customer_dni VARCHAR(20),
    total_amount DECIMAL(10,2) NOT NULL,
    tax_amount DECIMAL(10,2) DEFAULT 0,
    payment_method VARCHAR(50),
    status VARCHAR(20) DEFAULT 'PENDING',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create order_items table
CREATE TABLE IF NOT EXISTS order_items (
    id BIGSERIAL PRIMARY KEY,
    order_id BIGINT REFERENCES orders(id) ON DELETE CASCADE,
    product_id BIGINT REFERENCES products(id),
    quantity INTEGER NOT NULL,
    unit_price DECIMAL(10,2) NOT NULL,
    subtotal DECIMAL(10,2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create daily_cash table
CREATE TABLE IF NOT EXISTS daily_cash (
    id BIGSERIAL PRIMARY KEY,
    date DATE UNIQUE NOT NULL,
    opening_balance DECIMAL(10,2) DEFAULT 0,
    closing_balance DECIMAL(10,2) DEFAULT 0,
    total_sales DECIMAL(10,2) DEFAULT 0,
    total_expenses DECIMAL(10,2) DEFAULT 0,
    status VARCHAR(20) DEFAULT 'OPEN',
    opened_by BIGINT REFERENCES users(id),
    closed_by BIGINT REFERENCES users(id),
    opened_at TIMESTAMP,
    closed_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create audit_log table
CREATE TABLE IF NOT EXISTS audit_log (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT REFERENCES users(id),
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50) NOT NULL,
    entity_id BIGINT,
    details TEXT,
    ip_address INET,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create activity_logs table (si no existe)
CREATE TABLE IF NOT EXISTS activity_logs (
    id BIGSERIAL PRIMARY KEY,
    user_name VARCHAR(100) NOT NULL,
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50),
    entity_id BIGINT,
    details TEXT,
    ip_address INET,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create coupons table (si no existe)
CREATE TABLE IF NOT EXISTS coupons (
    id BIGSERIAL PRIMARY KEY,
    code VARCHAR(50) UNIQUE NOT NULL,
    discount INTEGER NOT NULL,
    expiry DATE NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    usage_count INTEGER DEFAULT 0,
    max_usage INTEGER,
    min_order_amount DECIMAL(10,2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Agregar campo customer_email a la tabla orders
ALTER TABLE orders ADD COLUMN IF NOT EXISTS customer_email VARCHAR(100);
ALTER TABLE orders ADD COLUMN IF NOT EXISTS customer_phone VARCHAR(20);

-- Actualizar órdenes existentes si es necesario
UPDATE orders 
SET customer_email = (
    SELECT email FROM users WHERE users.id = orders.user_id
) 
WHERE customer_email IS NULL AND user_id IS NOT NULL;

-- Corregir tipo de dato en audit_log
ALTER TABLE audit_log ALTER COLUMN details TYPE TEXT;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_activity_logs_created_at ON activity_logs(created_at);
CREATE INDEX IF NOT EXISTS idx_activity_logs_user ON activity_logs(user_name);
CREATE INDEX IF NOT EXISTS idx_coupons_code ON coupons(code);
CREATE INDEX IF NOT EXISTS idx_coupons_active_expiry ON coupons(is_active, expiry);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_available ON products(is_available);
CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_date ON orders(created_at);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_reservations_date ON reservations(reservation_date);

-- Insert default roles
INSERT INTO roles (name, description) VALUES 
('ADMIN', 'Administrador del sistema'),
('CAJERO', 'Personal de caja'),
('CONTADOR', 'Personal contable'),
('CLIENTE', 'Cliente del restaurante')
ON CONFLICT (name) DO NOTHING;

-- Insert default admin user (password: admin123)
INSERT INTO users (username, email, password, first_name, last_name, role_id, is_active) 
SELECT 'admin', 'admin@kizzez.com', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iOEcalwu', 'Administrador', 'Kizzez', id, true
FROM roles WHERE name = 'ADMIN'
ON CONFLICT (username) DO NOTHING;

-- Insert default categories
INSERT INTO categories (name, description, is_active) VALUES 
('Cafés', 'Variedad de cafés artesanales', true),
('Repostería', 'Pasteles, tartas y postres', true),
('Sandwiches', 'Sandwiches y paninis', true),
('Bebidas', 'Jugos, tés y refrescos', true)
ON CONFLICT (name) DO NOTHING;

-- Insert default products
INSERT INTO products (name, description, price, category_id, is_available, stock_quantity) 
SELECT 'Espresso', 'Café espresso tradicional, intenso y aromático', 8.50, id, true, 100
FROM categories WHERE name = 'Cafés'
ON CONFLICT DO NOTHING;

INSERT INTO products (name, description, price, category_id, is_available, stock_quantity) 
SELECT 'Cappuccino', 'Espresso con leche vaporizada y espuma', 12.00, id, true, 100
FROM categories WHERE name = 'Cafés'
ON CONFLICT DO NOTHING;

INSERT INTO products (name, description, price, category_id, is_available, stock_quantity) 
SELECT 'Latte', 'Espresso con leche vaporizada', 14.00, id, true, 100
FROM categories WHERE name = 'Cafés'
ON CONFLICT DO NOTHING;

INSERT INTO products (name, description, price, category_id, is_available, stock_quantity) 
SELECT 'Torta de Chocolate', 'Torta de chocolate con ganache', 18.00, id, true, 20
FROM categories WHERE name = 'Repostería'
ON CONFLICT DO NOTHING;

INSERT INTO products (name, description, price, category_id, is_available, stock_quantity) 
SELECT 'Cheesecake', 'Cheesecake de frutas del bosque', 22.00, id, true, 15
FROM categories WHERE name = 'Repostería'
ON CONFLICT DO NOTHING;

INSERT INTO products (name, description, price, category_id, is_available, stock_quantity) 
SELECT 'Club Sandwich', 'Sandwich triple con pollo, tocino y verduras', 16.00, id, true, 30
FROM categories WHERE name = 'Sandwiches'
ON CONFLICT DO NOTHING;

INSERT INTO products (name, description, price, category_id, is_available, stock_quantity) 
SELECT 'Panini de Pollo', 'Panini caliente con pollo y queso', 14.50, id, true, 25
FROM categories WHERE name = 'Sandwiches'
ON CONFLICT DO NOTHING;