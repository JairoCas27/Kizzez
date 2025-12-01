const API_CONFIG = {
    BASE_URL: 'http://localhost:8080/api',
    
    // Auth endpoints
    AUTH: {
        LOGIN: '/auth/login',
        REGISTER: '/auth/register',
        VERIFY: '/auth/verify',
        FORGOT_PASSWORD: '/auth/forgot-password',
        RESET_PASSWORD: '/auth/reset-password',
        VALIDATE_TOKEN: '/auth/validate-reset-token'
    },
    
    // User endpoints
    USERS: {
        BASE: '/users',
        BY_ID: (id) => `/users/${id}`,
        BY_USERNAME: (username) => `/users/username/${username}`,
        SEARCH: '/users/search',
        BY_ROLE: (role) => `/users/role/${role}`,
        CHANGE_PASSWORD: (id) => `/users/${id}/change-password`,
        COUNT_ACTIVE: '/users/count/active',
        CLIENTS: '/users/clients'
    },
    
    // Product endpoints
    PRODUCTS: {
        BASE: '/products',
        BY_ID: (id) => `/products/${id}`,
        AVAILABLE: '/products/available',
        BY_CATEGORY: (categoryId) => `/products/category/${categoryId}`,
        SEARCH: '/products/search',
        PRICE_RANGE: '/products/price-range',
        UPDATE_STOCK: (id) => `/products/${id}/stock`,
        COUNT_AVAILABLE: '/products/count/available'
    },
    
    // Category endpoints
    CATEGORIES: {
        BASE: '/categories',
        BY_ID: (id) => `/categories/${id}`,
        ACTIVE: '/categories/active'
    },
    
    // Order endpoints
    ORDERS: {
        BASE: '/orders',
        BY_ID: (id) => `/orders/${id}`,
        BY_ORDER_NUMBER: (orderNumber) => `/orders/order-number/${orderNumber}`,
        BY_USER: (userId) => `/orders/user/${userId}`,
        BY_STATUS: (status) => `/orders/status/${status}`,
        DATE_RANGE: '/orders/date-range',
        TOTAL_SALES: '/orders/total-sales',
        COUNT_COMPLETED: '/orders/count/completed',
        COUNT_TODAY: '/orders/count/today',
        TODAY_SALES: '/orders/sales/today',
        UPDATE_STATUS: (id) => `/orders/${id}/status`
    },
    
    // Boleta endpoints
    BOLETAS: {
        DOWNLOAD: (orderId) => `/boletas/orden/${orderId}`,
        VIEW: (orderId) => `/boletas/orden/${orderId}/ver`
    },
    
    // Dashboard endpoints
    DASHBOARD: {
        STATS: '/dashboard/stats',
        DAILY_SALES: '/dashboard/daily-sales',
        WEEKLY_SALES: '/dashboard/weekly-sales',
        MONTHLY_SALES: '/dashboard/monthly-sales',
        AVERAGE_DAILY_SALES: '/dashboard/average-daily-sales',
        TODAY_ORDERS: '/dashboard/today-orders',
        TODAY_SALES: '/dashboard/today-sales'
    },
    
    // Coupon endpoints
    COUPONS: {
        BASE: '/coupons',
        BY_ID: (id) => `/coupons/${id}`,
        BY_CODE: (code) => `/coupons/code/${code}`,
        ACTIVE: '/coupons/active',
        VALID: '/coupons/valid',
        VALIDATE: '/coupons/validate',
        USE: (code) => `/coupons/${code}/use`
    },
    
    // Activity endpoints - CORREGIDO
    ACTIVITY: {
        BASE: '/activity',
        BY_USER: (username) => `/activity/user/${username}`,
        LOG: '/activity/log',
        CLEAR: '/activity',
        CLEAR_OLD: (days) => `/activity/old/${days}`,
        COUNT: '/activity/count'
    }
};

// Utility functions for API calls
class ApiClient {
    static getHeaders(includeAuth = true) {
        const headers = {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        };
        
        if (includeAuth) {
            let token = localStorage.getItem('authToken');
            if (token) {
                token = token.toString().replace(/^["']|["']$/g, '').trim();
                if (token && token !== 'null' && token !== 'undefined') {
                    headers['Authorization'] = `Bearer ${token}`;
                    console.log('🔐 Token enviado en headers:', token.substring(0, 20) + '...');
                } else {
                    console.warn('⚠️ Token inválido encontrado:', token);
                    // Limpiar token inválido
                    localStorage.removeItem('authToken');
                }
            } else {
                console.warn('⚠️ No se encontró token en localStorage');
            }
        }
        
        return headers;
    }
    
    static async handleResponse(response) {
        if (!response.ok) {
            let errorMessage = `HTTP error! status: ${response.status}`;
            
            try {
                const errorData = await response.json();
                errorMessage = errorData.message || errorMessage;
            } catch (e) {
                // Si no se puede parsear como JSON, usar el status text
                errorMessage = response.statusText || errorMessage;
            }
            
            const error = new Error(errorMessage);
            error.status = response.status;
            throw error;
        }
        
        // Para respuestas vacías (204 No Content)
        if (response.status === 204) {
            return null;
        }
        
        // MEJORA: Manejar diferentes tipos de contenido
        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('application/pdf')) {
            return await response.blob();
        }
        
        // Para otros tipos de contenido, intentar parsear como JSON
        try {
            return await response.json();
        } catch (e) {
            // Si no es JSON, devolver el texto
            return await response.text();
        }
    }

    static async makeRequest(endpoint, options = {}) {
        const url = `${API_CONFIG.BASE_URL}${endpoint}`;
        
        // Configuración base
        const config = {
            method: 'GET',
            headers: ApiClient.getHeaders(),
            ...options
        };
        
        // Si hay body y es un objeto, convertirlo a JSON
        if (config.body && typeof config.body === 'object') {
            config.body = JSON.stringify(config.body);
            config.headers['Content-Type'] = 'application/json';
        }
        
        try {
            const response = await fetch(url, config);
            return await this.handleResponse(response);
        } catch (error) {
            console.error('API request failed:', error);
            throw error;
        }
    }
    
    static async get(endpoint) {
        return this.makeRequest(endpoint, { method: 'GET' });
    }
    
    static async post(endpoint, data) {
        return this.makeRequest(endpoint, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }
    
    static async put(endpoint, data) {
        const options = {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                ...ApiClient.getHeaders()
            }
        };
        
        // Solo agregar body si hay datos
        if (data) {
            options.body = JSON.stringify(data);
        }
        
        return this.makeRequest(endpoint, options);
    }
    
    static async delete(endpoint) {
        return this.makeRequest(endpoint, { method: 'DELETE' });
    }

    // MEJORA: Método específico para descargar archivos (PDFs)
    static async downloadFile(endpoint, filename) {
        try {
            const token = localStorage.getItem('authToken')?.replace(/^"|"$/g, '');
            const response = await fetch(`${API_CONFIG.BASE_URL}${endpoint}`, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!response.ok) {
                throw new Error(`Error ${response.status}: ${response.statusText}`);
            }

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.style.display = 'none';
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
            
            return true;
        } catch (error) {
            console.error('Error downloading file:', error);
            throw error;
        }
    }
}

// Auth helper functions
class AuthHelper {
    
    static isAuthenticated() {
        const token = localStorage.getItem('authToken');
        return token && token !== 'null' && token !== 'undefined';
    }
    
    static getUser() {
        const userStr = localStorage.getItem('user');
        return userStr ? JSON.parse(userStr) : null;
    }
    
    static hasRole(role) {
        const user = this.getUser();
        return user && user.role === role;
    }
    
    static hasAnyRole(...roles) {
        const user = this.getUser();
        return user && roles.includes(user.role);
    }
    
    static logout() {
        localStorage.removeItem('authToken');
        localStorage.removeItem('user');
        window.location.href = 'login.html';
    }
}

// User profile management functions
class UserProfile {
    static async updateProfile(userId, profileData) {
        try {
            const response = await ApiClient.put(API_CONFIG.USERS.BY_ID(userId), profileData);
            
            // Actualizar localStorage
            const currentUser = JSON.parse(localStorage.getItem('user'));
            const updatedUser = { ...currentUser, ...profileData };
            localStorage.setItem('user', JSON.stringify(updatedUser));
            
            return response;
        } catch (error) {
            console.error('Error updating profile:', error);
            throw error;
        }
    }
    
    static async changePassword(userId, passwordData) {
        try {
            const response = await ApiClient.put(API_CONFIG.USERS.CHANGE_PASSWORD(userId), passwordData);
            return response;
        } catch (error) {
            console.error('Error changing password:', error);
            throw error;
        }
    }
    
    static async getOrders(userId) {
        try {
            const response = await ApiClient.get(API_CONFIG.ORDERS.BY_USER(userId));
            return response;
        } catch (error) {
            console.error('Error fetching orders:', error);
            throw error;
        }
    }
}

// Exportar las nuevas clases
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { API_CONFIG, ApiClient, AuthHelper, UserProfile };
}