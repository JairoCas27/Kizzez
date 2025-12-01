// roleNavigation.js - Gestión de navegación basada en roles
class RoleNavigation {
    static init() {
        this.updateNavigationLinks();
    }
    
    static updateNavigationLinks() {
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        const role = user.role;
        
        // Mostrar/enlaces según el rol
        this.toggleAdminLinks(role === 'ADMIN');
        
        // Actualizar información del usuario en todas las páginas
        this.updateUserInfo();
    }
    
    static toggleAdminLinks(show) {
        const adminLinks = document.querySelectorAll('[id*="admin-link"], [class*="admin-link"]');
        adminLinks.forEach(link => {
            link.style.display = show ? 'inline-block' : 'none';
        });
        
        // Para el módulo de cajero y contador, mostrar solo si es admin
        if (window.location.pathname.includes('Cajero.html') || 
            window.location.pathname.includes('contador.html')) {
            const adminPanelLinks = document.querySelectorAll('.admin-panel-link');
            adminPanelLinks.forEach(link => {
                link.style.display = show ? 'block' : 'none';
            });
        }
    }
    
    static updateUserInfo() {
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        
        // Actualizar información en el admin panel
        const adminUsername = document.getElementById('adminUsername');
        const adminEmail = document.getElementById('adminEmail');
        
        if (adminUsername) {
            adminUsername.textContent = user.username || 'Administrador';
        }
        if (adminEmail) {
            adminEmail.textContent = user.email || 'admin@kizzez.com';
        }
        
        // Actualizar en otros módulos si es necesario
        const userInfoElements = document.querySelectorAll('.user-info, .current-user');
        userInfoElements.forEach(element => {
            if (user.username) {
                element.textContent = user.username;
            }
        });
    }
    
    static hasRole(requiredRole) {
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        return user.role === requiredRole || user.role === 'ADMIN';
    }
    
    static redirectBasedOnRole() {
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        const currentPage = window.location.pathname;
        
        // Si no está autenticado, redirigir al login
        if (!localStorage.getItem('authToken')) {
            window.location.href = 'login.html';
            return;
        }
        
        // Verificar acceso a páginas según rol
        if (currentPage.includes('admin.html') && !this.hasRole('ADMIN')) {
            window.location.href = 'login.html';
            return;
        }
        
        if (currentPage.includes('Cajero.html') && !this.hasRole('CAJERO')) {
            window.location.href = 'login.html';
            return;
        }
        
        if (currentPage.includes('contador.html') && !this.hasRole('CONTADOR')) {
            window.location.href = 'login.html';
            return;
        }
    }
}

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', function() {
    RoleNavigation.init();
    RoleNavigation.redirectBasedOnRole();
});