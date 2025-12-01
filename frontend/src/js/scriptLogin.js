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
    
    // En la función handleLogin, reemplaza la parte de redirección:
    setTimeout(() => {
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        
        // Si el usuario quiere una página específica (por ejemplo, desde un enlace)
        const urlParams = new URLSearchParams(window.location.search);
        const redirectTo = urlParams.get('redirect');
        
        if (redirectTo) {
            window.location.href = redirectTo;
            return;
        }
        
        // Redirección normal basada en rol
        switch(user.role) {
            case 'ADMIN':
                window.location.href = 'admin.html';
                break;
            case 'CAJERO':
                window.location.href = 'Cajero.html';
                break;
            case 'CONTADOR':
                window.location.href = 'contador.html';
                break;
            default:
                window.location.href = 'index.html';
        }
    }, 1000);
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

// Login - VERSIÓN CORREGIDA
function handleLogin() {
    const loginForm = document.getElementById('loginForm');
    if (!loginForm) return;
    
    loginForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        if (!handleNativeValidation(loginForm)) return;

        const username = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;
        const submitBtn = this.querySelector('button[type="submit"]');
        const originalText = mostrarLoading(submitBtn);
        
        try {
            console.log('Enviando login...', { username, password });
            
            const response = await fetch(`${API_BASE_URL}/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ 
                    username: username, 
                    password: password 
                })
            });

            console.log('Respuesta recibida:', response.status, response.statusText);

            if (!response.ok) {
                if (response.status === 401) {
                    throw new Error('Credenciales incorrectas. Verifica tu usuario y contraseña.');
                }
                throw new Error(`Error del servidor: ${response.status}`);
            }

            let data;
            try {
                data = await response.json();
                console.log('Datos recibidos:', data);
            } catch (jsonError) {
                console.error('Error parseando JSON:', jsonError);
                throw new Error('Respuesta inválida del servidor');
            }
            
            if (!data.token) {
                throw new Error('Token no recibido del servidor');
            }

            // GUARDAR DATOS - VERSIÓN CORREGIDA
            localStorage.setItem('authToken', data.token);
            
            // Manejar diferentes estructuras de respuesta
            if (data.user) {
                // Si viene el objeto user completo
                localStorage.setItem('user', JSON.stringify(data.user));
            } else if (data.userId) {
                // Si viene userId y campos individuales
                localStorage.setItem('user', JSON.stringify({
                    id: data.userId,
                    username: data.username,
                    email: data.email,
                    role: data.role,
                    firstName: data.firstName,
                    lastName: data.lastName
                }));
            } else {
                // Fallback: construir con datos disponibles
                localStorage.setItem('user', JSON.stringify({
                    id: data.id || null,
                    username: data.username,
                    email: data.email,
                    role: data.role
                }));
            }

            showToast('Login exitoso', 'success');
            
            // Redirigir después de un breve delay
            setTimeout(() => {
                const user = JSON.parse(localStorage.getItem('user') || '{}');
                switch(user.role) {
                    case 'ADMIN':
                        window.location.href = 'admin.html';
                        break;
                    case 'CAJERO':
                        window.location.href = 'Cajero.html';
                        break;
                    case 'CONTADOR':
                        window.location.href = 'contador.html';
                        break;
                    default:
                        window.location.href = 'index.html';
                }
            }, 1000);
            
        } catch (error) {
            console.error('Error completo:', error);
            showToast(error.message || 'Error al iniciar sesión', 'danger');
        } finally {
            ocultarLoading(submitBtn, originalText);
        }
    });
}

// Register - VERSIÓN CORREGIDA
function handleRegister() {
    const registerForm = document.getElementById('registerForm');
    if (!registerForm) return;
    
    registerForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        if (!handleNativeValidation(registerForm)) return;

        const registerData = {
            username: document.getElementById('registerUsername').value,
            email: document.getElementById('registerEmail').value,
            password: document.getElementById('registerPassword').value,
            firstName: document.getElementById('registerFirstName').value,
            lastName: document.getElementById('registerLastName').value,
            dni: document.getElementById('registerDni').value || null,
            phone: document.getElementById('registerPhone').value || null
        };
        
        const submitBtn = this.querySelector('button[type="submit"]');
        const originalText = mostrarLoading(submitBtn);
        
        try {
            console.log('Enviando registro...', registerData);
            
            const response = await fetch(`${API_BASE_URL}/auth/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(registerData)
            });

            console.log('Respuesta registro:', response.status);

            if (!response.ok) {
                throw new Error(`Error en el registro: ${response.status}`);
            }

            let data;
            try {
                data = await response.json();
                console.log('Datos registro:', data);
            } catch (jsonError) {
                throw new Error('Respuesta inválida del servidor');
            }

            if (!data.token) {
                throw new Error('Token no recibido del servidor');
            }

            // GUARDAR DATOS - VERSIÓN CORREGIDA
            localStorage.setItem('authToken', data.token);
            
            // Manejar diferentes estructuras de respuesta
            if (data.user) {
                localStorage.setItem('user', JSON.stringify(data.user));
            } else if (data.userId) {
                localStorage.setItem('user', JSON.stringify({
                    id: data.userId,
                    username: data.username,
                    email: data.email,
                    role: data.role,
                    firstName: registerData.firstName,
                    lastName: registerData.lastName
                }));
            } else {
                localStorage.setItem('user', JSON.stringify({
                    id: data.id || null,
                    username: data.username,
                    email: data.email,
                    role: data.role
                }));
            }

            showToast('Registro exitoso', 'success');
            
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 2000);
            
        } catch (error) {
            console.error('Error registro:', error);
            showToast(error.message || 'Error en el registro', 'danger');
        } finally {
            ocultarLoading(submitBtn, originalText);
        }
    });
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    console.log('Inicializando scripts de login...');
    
    // Verificar si ya está logueado
    if (localStorage.getItem('authToken')) {
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        console.log('Usuario ya logueado:', user);
        
        // Redirigir según rol
        switch(user.role) {
            case 'ADMIN':
                window.location.href = 'admin.html';
                break;
            case 'CAJERO':
                window.location.href = 'Cajero.html';
                break;
            case 'CONTADOR':
                window.location.href = 'contador.html';
                break;
            default:
                console.log('Usuario normal, puede hacer login nuevamente');
        }
    }
    
    // Inicializar handlers
    handleLogin();
    handleRegister();
    
    console.log('Scripts de login inicializados correctamente');
});