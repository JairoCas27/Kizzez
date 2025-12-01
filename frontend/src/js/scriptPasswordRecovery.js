// Configuración de la API
const API_BASE_URL = 'http://localhost:8080/api';

// Utilidades
function mostrarError(elemento, mensaje) {
    elemento.textContent = mensaje;
    elemento.style.display = 'block';
}

function ocultarError(elemento) {
    elemento.style.display = 'none';
}

function mostrarLoading(boton) {
    const originalText = boton.textContent;
    boton.innerHTML = '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Procesando...';
    boton.disabled = true;
    return originalText;
}

function ocultarLoading(boton, textoOriginal) {
    boton.textContent = textoOriginal;
    boton.disabled = false;
}

function showToast(message, type = 'success') {
    const toastContainer = document.getElementById('toast-container');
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
    
    setTimeout(() => {
        if (toast.parentNode) {
            toast.parentNode.removeChild(toast);
        }
    }, 5000);
}

function handleNativeValidation(form) {
    if (!form.checkValidity()) {
        form.classList.add('was-validated');
        const firstInvalid = form.querySelector(':invalid');
        if (firstInvalid) firstInvalid.focus();
        return false;
    }
    return true;
}

// Recuperación de contraseña - Enviar token
function handleRecovery() {
    const recoveryForm = document.getElementById('recoveryForm');
    if (!recoveryForm) return;
    
    recoveryForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        if (!handleNativeValidation(recoveryForm)) return;

        const email = document.getElementById('recoveryEmail').value;
        const submitBtn = this.querySelector('button[type="submit"]');
        const originalText = mostrarLoading(submitBtn);
        
        try {
            const response = await fetch(`${API_BASE_URL}/auth/forgot-password`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || `Error: ${response.status}`);
            }

            showToast(data.message || 'Se ha enviado un token de recuperación a tu correo.', 'success');
            
            // Redirigir a la página de restablecimiento después de 2 segundos
            setTimeout(() => {
                window.location.href = `RestablecerContra.html?email=${encodeURIComponent(email)}`;
            }, 2000);
            
        } catch (error) {
            console.error('Error:', error);
            showToast(error.message || 'Error al enviar el token de recuperación', 'danger');
        } finally {
            ocultarLoading(submitBtn, originalText);
        }
    });
}

// Restablecimiento de contraseña
function handleReset() {
    const resetForm = document.getElementById('resetForm');
    if (!resetForm) return;
    
    // Si hay un email en la URL, establecerlo en el campo
    const urlParams = new URLSearchParams(window.location.search);
    const email = urlParams.get('email');
    if (email) {
        document.getElementById('resetEmail').value = email;
    }
    
    resetForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        if (!handleNativeValidation(resetForm)) return;

        const resetData = {
            email: document.getElementById('resetEmail').value,
            token: document.getElementById('resetToken').value,
            newPassword: document.getElementById('resetPassword').value,
            confirmPassword: document.getElementById('resetConfirmPassword').value
        };
        
        // Validar que las contraseñas coincidan
        if (resetData.newPassword !== resetData.confirmPassword) {
            showToast('Las contraseñas no coinciden', 'danger');
            return;
        }
        
        const submitBtn = this.querySelector('button[type="submit"]');
        const originalText = mostrarLoading(submitBtn);
        
        try {
            const response = await fetch(`${API_BASE_URL}/auth/reset-password`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    token: resetData.token,
                    newPassword: resetData.newPassword,
                    confirmPassword: resetData.confirmPassword
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || `Error: ${response.status}`);
            }

            showToast(data.message || 'Contraseña restablecida correctamente', 'success');
            
            // Redirigir al login después de 2 segundos
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 2000);
            
        } catch (error) {
            console.error('Error:', error);
            showToast(error.message || 'Error al restablecer la contraseña', 'danger');
        } finally {
            ocultarLoading(submitBtn, originalText);
        }
    });
}

// Validar token en tiempo real
function setupTokenValidation() {
    const tokenInput = document.getElementById('resetToken');
    if (!tokenInput) return;

    tokenInput.addEventListener('blur', async function() {
        const token = this.value.trim();
        if (token.length === 0) return;

        try {
            const response = await fetch(`${API_BASE_URL}/auth/validate-reset-token/${token}`);
            const data = await response.json();

            if (!response.ok || !data.valid) {
                this.classList.add('is-invalid');
                showToast('Token inválido o expirado', 'danger');
            } else {
                this.classList.remove('is-invalid');
                this.classList.add('is-valid');
            }
        } catch (error) {
            console.error('Error validando token:', error);
        }
    });
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    handleRecovery();
    handleReset();
    setupTokenValidation();
});