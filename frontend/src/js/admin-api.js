// admin-api.js - Servicios para conectar con el backend
class AdminAPI {
    
    // ========== DASHBOARD ==========
    static async getDashboardStats() {
        try {
            return await ApiClient.get(API_CONFIG.DASHBOARD.STATS);
        } catch (error) {
            console.error('Error fetching dashboard stats:', error);
            throw error;
        }
    }
    
    static async getTodayOrders() {
        try {
            return await ApiClient.get(API_CONFIG.DASHBOARD.TODAY_ORDERS);
        } catch (error) {
            console.error('Error fetching today orders:', error);
            throw error;
        }
    }
    
    static async getTodaySales() {
        try {
            return await ApiClient.get(API_CONFIG.DASHBOARD.TODAY_SALES);
        } catch (error) {
            console.error('Error fetching today sales:', error);
            throw error;
        }
    }
    
    // ========== PRODUCTOS ==========
    static async getProducts() {
        try {
            return await ApiClient.get(API_CONFIG.PRODUCTS.BASE);
        } catch (error) {
            console.error('Error fetching products:', error);
            throw error;
        }
    }
    
    static async getProductById(id) {
        try {
            return await ApiClient.get(API_CONFIG.PRODUCTS.BY_ID(id));
        } catch (error) {
            console.error('Error fetching product:', error);
            throw error;
        }
    }
    
    static async createProduct(productData) {
        try {
            return await ApiClient.post(API_CONFIG.PRODUCTS.BASE, productData);
        } catch (error) {
            console.error('Error creating product:', error);
            throw error;
        }
    }
    
    static async updateProduct(id, productData) {
        try {
            return await ApiClient.put(API_CONFIG.PRODUCTS.BY_ID(id), productData);
        } catch (error) {
            console.error('Error updating product:', error);
            throw error;
        }
    }
    
    static async deleteProduct(id) {
        try {
            return await ApiClient.delete(API_CONFIG.PRODUCTS.BY_ID(id));
        } catch (error) {
            console.error('Error deleting product:', error);
            throw error;
        }
    }
    
    static async updateStock(id, quantity) {
        try {
            return await ApiClient.put(API_CONFIG.PRODUCTS.UPDATE_STOCK(id), null, {
                params: { quantity }
            });
        } catch (error) {
            console.error('Error updating stock:', error);
            throw error;
        }
    }
    
    // ========== USUARIOS ==========
    static async getUsers() {
        try {
            return await ApiClient.get(API_CONFIG.USERS.BASE);
        } catch (error) {
            console.error('Error fetching users:', error);
            throw error;
        }
    }
    
    static async getUserById(id) {
        try {
            return await ApiClient.get(API_CONFIG.USERS.BY_ID(id));
        } catch (error) {
            console.error('Error fetching user:', error);
            throw error;
        }
    }
    
    static async createUser(userData) {
        try {
            return await ApiClient.post(API_CONFIG.USERS.BASE, userData);
        } catch (error) {
            console.error('Error creating user:', error);
            throw error;
        }
    }
    
    static async updateUser(id, userData) {
        try {
            return await ApiClient.put(API_CONFIG.USERS.BY_ID(id), userData);
        } catch (error) {
            console.error('Error updating user:', error);
            throw error;
        }
    }
    
    static async deleteUser(id) {
        try {
            return await ApiClient.delete(API_CONFIG.USERS.BY_ID(id));
        } catch (error) {
            console.error('Error deleting user:', error);
            throw error;
        }
    }
    
    static async changePassword(id, currentPassword, newPassword) {
        try {
            return await ApiClient.put(API_CONFIG.USERS.CHANGE_PASSWORD(id), null, {
                params: { currentPassword, newPassword }
            });
        } catch (error) {
            console.error('Error changing password:', error);
            throw error;
        }
    }

    // ========== CLIENTES ==========
    static async getClients() {
        try {
            return await ApiClient.get(API_CONFIG.USERS.CLIENTS);
        } catch (error) {
            console.error('Error fetching clients:', error);
            throw error;
        }
    }

    // ========== PEDIDOS ==========
    static async getOrders() {
        try {
            return await ApiClient.get(API_CONFIG.ORDERS.BASE);
        } catch (error) {
            console.error('Error fetching orders:', error);
            throw error;
        }
    }

    static async getOrderById(id) {
        try {
            return await ApiClient.get(API_CONFIG.ORDERS.BY_ID(id));
        } catch (error) {
            console.error('Error fetching order:', error);
            throw error;
        }
    }

    static async createOrder(orderData) {
        try {
            return await ApiClient.post(API_CONFIG.ORDERS.BASE, orderData);
        } catch (error) {
            console.error('Error creating order:', error);
            throw error;
        }
    }

    static async updateOrderStatus(id, status) {
        try {
            // Construir la URL con el parámetro status como query parameter
            const url = `${API_CONFIG.ORDERS.UPDATE_STATUS(id)}?status=${encodeURIComponent(status)}`;
            return await ApiClient.put(url);
        } catch (error) {
            console.error('Error updating order status:', error);
            throw error;
        }
    }

    static async deleteOrder(id) {
        try {
            return await ApiClient.delete(API_CONFIG.ORDERS.BY_ID(id));
        } catch (error) {
            console.error('Error deleting order:', error);
            throw error;
        }
    }
    
    // ========== CATEGORÍAS ==========
    static async getCategories() {
        try {
            return await ApiClient.get(API_CONFIG.CATEGORIES.BASE);
        } catch (error) {
            console.error('Error fetching categories:', error);
            throw error;
        }
    }
    
    static async getActiveCategories() {
        try {
            return await ApiClient.get(API_CONFIG.CATEGORIES.ACTIVE);
        } catch (error) {
            console.error('Error fetching active categories:', error);
            throw error;
        }
    }
    
    static async createCategory(categoryData) {
        try {
            return await ApiClient.post(API_CONFIG.CATEGORIES.BASE, categoryData);
        } catch (error) {
            console.error('Error creating category:', error);
            throw error;
        }
    }
    
    static async updateCategory(id, categoryData) {
        try {
            return await ApiClient.put(API_CONFIG.CATEGORIES.BY_ID(id), categoryData);
        } catch (error) {
            console.error('Error updating category:', error);
            throw error;
        }
    }
    
    static async deleteCategory(id) {
        try {
            return await ApiClient.delete(API_CONFIG.CATEGORIES.BY_ID(id));
        } catch (error) {
            console.error('Error deleting category:', error);
            throw error;
        }
    }
    
    // ========== CUPONES ==========
    static async getCoupons() {
        try {
            return await ApiClient.get(API_CONFIG.COUPONS.BASE);
        } catch (error) {
            console.error('Error fetching coupons:', error);
            throw error;
        }
    }
    
    static async getActiveCoupons() {
        try {
            return await ApiClient.get(API_CONFIG.COUPONS.ACTIVE);
        } catch (error) {
            console.error('Error fetching active coupons:', error);
            throw error;
        }
    }
    
    static async createCoupon(couponData) {
        try {
            return await ApiClient.post(API_CONFIG.COUPONS.BASE, couponData);
        } catch (error) {
            console.error('Error creating coupon:', error);
            throw error;
        }
    }
    
    static async updateCoupon(id, couponData) {
        try {
            return await ApiClient.put(API_CONFIG.COUPONS.BY_ID(id), couponData);
        } catch (error) {
            console.error('Error updating coupon:', error);
            throw error;
        }
    }
    
    static async deleteCoupon(id) {
        try {
            return await ApiClient.delete(API_CONFIG.COUPONS.BY_ID(id));
        } catch (error) {
            console.error('Error deleting coupon:', error);
            throw error;
        }
    }
    
    static async validateCoupon(code, orderAmount) {
        try {
            return await ApiClient.post(API_CONFIG.COUPONS.VALIDATE, null, {
                params: { code, orderAmount }
            });
        } catch (error) {
            console.error('Error validating coupon:', error);
            throw error;
        }
    }
    
    // ========== ACTIVIDAD ==========
    static async getActivityLogs() {
        try {
            return await ApiClient.get(API_CONFIG.ACTIVITY.BASE);
        } catch (error) {
            console.error('Error fetching activity logs:', error);
            throw error;
        }
    }
    
    // CORREGIDO: Función logActivity mejorada
    static async logActivity(activityData) {
        try {
            // Enviar como body en lugar de params
            return await ApiClient.post(API_CONFIG.ACTIVITY.LOG, activityData);
        } catch (error) {
            console.error('Error logging activity:', error);
            
            // Si hay error de parámetro faltante, intentar formato alternativo
            if (error.message && error.message.includes('Required request parameter')) {
                console.warn('Error de parámetro en logActivity, intentando formato alternativo...');
                try {
                    // Formato alternativo: enviar action y details como parámetros separados
                    const params = new URLSearchParams();
                    params.append('action', activityData.action || '');
                    params.append('details', activityData.details || '');
                    params.append('userName', activityData.userName || '');
                    
                    const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ACTIVITY.LOG}`, {
                        method: 'POST',
                        headers: ApiClient.getHeaders(),
                        body: params
                    });
                    
                    return await ApiClient.handleResponse(response);
                } catch (secondError) {
                    console.error('Error alternativo logging activity:', secondError);
                    throw secondError;
                }
            }
            throw error;
        }
    }
    
    static async clearActivityLogs() {
        try {
            return await ApiClient.delete(API_CONFIG.ACTIVITY.CLEAR);
        } catch (error) {
            console.error('Error clearing activity logs:', error);
            throw error;
        }
    }
    
    // ========== BOLETAS ==========
    static async downloadBoleta(orderId) {
        try {
            return await ApiClient.downloadFile(
                API_CONFIG.BOLETAS.DOWNLOAD(orderId), 
                `boleta_${orderId}.pdf`
            );
        } catch (error) {
            console.error('Error downloading boleta:', error);
            throw error;
        }
    }
    
    static async viewBoleta(orderId) {
        try {
            return await ApiClient.get(API_CONFIG.BOLETAS.VIEW(orderId));
        } catch (error) {
            console.error('Error viewing boleta:', error);
            throw error;
        }
    }
    
    static async getOrdersByUserId(userId) {
        try {
            return await ApiClient.get(API_CONFIG.ORDERS.BY_USER(userId));
        } catch (error) {
            console.error('Error fetching user orders:', error);
            throw error;
        }
    }
}