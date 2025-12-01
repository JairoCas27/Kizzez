// userManager.js - VERSIÓN MEJORADA
class UserManager {
    constructor() {
        this.init();
    }
    
    init() {
        this.updateUserInterface();
        this.setupEventListeners();
    }
    
    setupEventListeners() {
        window.addEventListener('storage', (e) => {
            if (e.key === 'authToken' || e.key === 'user') {
                this.updateUserInterface();
            }
        });
        
        // Escuchar eventos personalizados de actualización de usuario
        window.addEventListener('userUpdated', () => {
            this.updateUserInterface();
        });
    }
    
    updateUserInterface() {
        const userDropdown = document.getElementById('userDropdown');
        if (!userDropdown) return;
        
        const user = this.getUser();
        const dropdownMenu = userDropdown.nextElementSibling;
        
        if (user) {
            const userInitial = this.getUserInitial(user);
            const userColor = this.generateUserColor(user.id || user.username);
            
            userDropdown.innerHTML = `
                <div class="user-avatar" style="background-color: ${userColor}">
                    ${userInitial}
                </div>
                <span class="user-greeting ms-2 d-none d-md-inline">Hola, ${user.firstName || user.username}</span>
            `;
            
            if (dropdownMenu) {
                dropdownMenu.innerHTML = `
                    <li><a class="dropdown-item" href="usuario.html"><i class="bi bi-person me-2"></i>Mi Perfil</a></li>
                    ${user.role === 'ADMIN' ? '<li><a class="dropdown-item" href="admin.html"><i class="bi bi-gear me-2"></i>Panel Admin</a></li>' : ''}
                    ${user.role === 'CAJERO' ? '<li><a class="dropdown-item" href="Cajero.html"><i class="bi bi-cash-coin me-2"></i>Módulo Cajero</a></li>' : ''}
                    ${user.role === 'CONTADOR' ? '<li><a class="dropdown-item" href="contador.html"><i class="bi bi-graph-up me-2"></i>Panel Contador</a></li>' : ''}
                    <li><hr class="dropdown-divider"></li>
                    <li><a class="dropdown-item" href="#" onclick="userManager.logout()"><i class="bi bi-box-arrow-right me-2"></i>Cerrar Sesión</a></li>
                `;
            }
        } else {
            userDropdown.innerHTML = `
                <i class="bi bi-person-circle fs-5" aria-hidden="true"></i>
                <span class="ms-2 d-none d-md-inline">Mi Cuenta</span>
            `;
            
            if (dropdownMenu) {
                dropdownMenu.innerHTML = `
                    <li><a class="dropdown-item" href="login.html"><i class="bi bi-box-arrow-in-right me-2"></i>Iniciar sesión</a></li>
                    <li><a class="dropdown-item" href="registrarse.html"><i class="bi bi-person-plus me-2"></i>Registrarse</a></li>
                `;
            }
        }
    }
    
    getUser() {
        try {
            const userStr = localStorage.getItem('user');
            return userStr ? JSON.parse(userStr) : null;
        } catch (error) {
            console.error('Error al obtener usuario:', error);
            return null;
        }
    }
    
    getUserInitial(user) {
        if (user.firstName && user.lastName) {
            return (user.firstName.charAt(0) + user.lastName.charAt(0)).toUpperCase();
        } else if (user.firstName) {
            return user.firstName.charAt(0).toUpperCase();
        } else if (user.username) {
            return user.username.charAt(0).toUpperCase();
        }
        return 'U';
    }
    
    generateUserColor(seed) {
        let hash = 0;
        for (let i = 0; i < (seed || '').length; i++) {
            hash = seed.charCodeAt(i) + ((hash << 5) - hash);
        }
        const hue = hash % 360;
        return `hsl(${hue}, 70%, 45%)`;
    }
    
    async refreshUserData() {
        try {
            const user = this.getUser();
            if (!user || !user.id) return;
            
            const userData = await ApiClient.get(API_CONFIG.USERS.BY_ID(user.id));
            const updatedUser = { ...user, ...userData };
            localStorage.setItem('user', JSON.stringify(updatedUser));
            
            // Disparar evento para actualizar la UI
            window.dispatchEvent(new Event('userUpdated'));
            
        } catch (error) {
            console.error('Error al actualizar datos del usuario:', error);
        }
    }
    
    logout() {
        localStorage.removeItem('authToken');
        localStorage.removeItem('user');
        localStorage.removeItem('cart');
        window.location.href = 'index.html';
    }
    
    isAuthenticated() {
        const token = localStorage.getItem('authToken');
        return token && token !== 'null' && token !== 'undefined';
    }
    
    hasRole(role) {
        const user = this.getUser();
        return user && user.role === role;
    }

    // Agregar esta función al userManager.js
    cleanInvalidToken() {
        const token = localStorage.getItem('authToken');
        if (token) {
            const cleanToken = token.replace(/^["']|["']$/g, '').trim();
            if (cleanToken === 'null' || cleanToken === 'undefined' || cleanToken.length < 10) {
                console.warn('🧹 Limpiando token inválido');
                localStorage.removeItem('authToken');
                localStorage.removeItem('user');
                return true;
            }
        }
        return false;
    }

    // Llamar esta función al inicio de isAuthenticated()
    isAuthenticated() {
        this.cleanInvalidToken(); // Limpiar tokens inválidos primero
        const token = localStorage.getItem('authToken');
        return token && token !== 'null' && token !== 'undefined';
    }
}

// Inicializar el gestor de usuario global
const userManager = new UserManager();