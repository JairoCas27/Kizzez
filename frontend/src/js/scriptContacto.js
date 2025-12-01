// Contact Page JavaScript - Versión simulada
class ContactPage {
    constructor() {
        this.init();
    }
    
    init() {
        this.setupEventListeners();
        this.updateCartCount();
        this.checkAuthentication();
    }
    
    checkAuthentication() {
        const token = localStorage.getItem('authToken');
        if (token) {
            const user = JSON.parse(localStorage.getItem('user') || '{}');
            this.updateUserInterface(user);
        }
    }
    
    updateUserInterface(user) {
        const userDropdown = document.getElementById('userDropdown');
        if (userDropdown) {
            const dropdownMenu = userDropdown.nextElementSibling;
            dropdownMenu.innerHTML = `
                <li><a class="dropdown-item" href="usuario.html"><i class="bi bi-person me-2"></i>Mi Perfil</a></li>
                ${user.role === 'ADMIN' ? '<li><a class="dropdown-item" href="admin.html"><i class="bi bi-gear me-2"></i>Panel Admin</a></li>' : ''}
                ${user.role === 'CAJERO' ? '<li><a class="dropdown-item" href="Cajero.html"><i class="bi bi-cash-coin me-2"></i>Módulo Cajero</a></li>' : ''}
                ${user.role === 'CONTADOR' ? '<li><a class="dropdown-item" href="contador.html"><i class="bi bi-graph-up me-2"></i>Panel Contador</a></li>' : ''}
                <li><hr class="dropdown-divider"></li>
                <li><a class="dropdown-item" href="#" onclick="userManager.logout()"><i class="bi bi-box-arrow-right me-2"></i>Cerrar Sesión</a></li>
            `;
        }
    }
    
    setupEventListeners() {
        const form = document.getElementById('contactForm');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleSubmit();
            });
        }
    }
    
    async handleSubmit() {
        const form = document.getElementById('contactForm');
        if (!form.checkValidity()) {
            form.classList.add('was-validated');
            return;
        }
        
        const formData = {
            nombre: document.getElementById('name').value,
            email: document.getElementById('email').value,
            mensaje: document.getElementById('message').value
        };
        
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        
        try {
            // Mostrar estado de carga
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Enviando...';
            
            // Simular envío del mensaje (sin conexión real a la API)
            await this.simulateApiCall(1500); // Simular 1.5 segundos de espera
            
            // Mostrar éxito
            showToast('¡Mensaje enviado con éxito! Te responderemos pronto. ✨', 'success');
            
            // Limpiar formulario
            form.reset();
            form.classList.remove('was-validated');
            
            // Mostrar en consola los datos (solo para desarrollo)
            console.log('📧 Mensaje de contacto simulado:', formData);
            
        } catch (error) {
            console.error('Error simulado:', error);
            showToast('Error al enviar el mensaje. Por favor, intente más tarde.', 'danger');
        } finally {
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalText;
        }
    }
    
    // Simular llamada a la API
    simulateApiCall(duration) {
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve({
                    success: true,
                    message: 'Mensaje recibido correctamente',
                    timestamp: new Date().toISOString()
                });
            }, duration);
        });
    }
    
    updateCartCount() {
        cartManager.updateCartUI();
    }
}

// Global functions
function logout() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    localStorage.removeItem('cart');
    localStorage.removeItem('cartCount');
    window.location.href = 'index.html';
}

function showToast(message, type = 'success') {
    let toastContainer = document.getElementById('toast-container');
    if (!toastContainer) {
        toastContainer = document.createElement('div');
        toastContainer.id = 'toast-container';
        toastContainer.className = 'position-fixed top-0 end-0 p-3';
        toastContainer.style.zIndex = '9999';
        document.body.appendChild(toastContainer);
    }
    
    const toastId = 'toast-' + Date.now();
    const toast = document.createElement('div');
    toast.id = toastId;
    toast.className = `toast align-items-center text-white bg-${type === 'success' ? 'success' : 'danger'} border-0`;
    toast.setAttribute('role', 'alert');
    
    toast.innerHTML = `
        <div class="d-flex">
            <div class="toast-body">
                ${message}
            </div>
            <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
        </div>
    `;
    
    toastContainer.appendChild(toast);
    
    const bsToast = new bootstrap.Toast(toast);
    bsToast.show();
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        if (toast.parentNode) {
            toast.parentNode.removeChild(toast);
        }
    }, 5000);
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    new ContactPage();
});