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
    
    // Limpiar toast después de 5 segundos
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

// Login - VERSIÓN MEJORADA CON MENSAJES ESPECÍFICOS
function handleLogin() {
    const loginForm = document.getElementById('loginForm');
    if (!loginForm) return;
    
    loginForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        if (!handleNativeValidation(loginForm)) return;

        const usernameOrEmail = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;
        const submitBtn = this.querySelector('button[type="submit"]');
        const originalText = mostrarLoading(submitBtn);
        
        try {
            console.log('Enviando login...', { usernameOrEmail });
            
            const response = await fetch(`${API_BASE_URL}/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ 
                    username: usernameOrEmail, 
                    password: password 
                })
            });

            console.log('Respuesta recibida:', response.status, response.statusText);

            let data;
            try {
                data = await response.json();
                console.log('Datos recibidos:', data);
            } catch (jsonError) {
                console.error('Error parseando JSON:', jsonError);
                // Si no se puede parsear JSON, es un error grave
                throw new Error('Error del servidor. Intenta nuevamente más tarde.');
            }

            if (!response.ok) {
                // Usar el mensaje del backend si existe, de lo contrario, uno genérico
                let errorMessage = data?.message || data?.error || 'Error en el servidor';
                
                // Mapear mensajes específicos del backend
                if (errorMessage.toLowerCase().includes('usuario') || 
                    errorMessage.toLowerCase().includes('user') ||
                    errorMessage.toLowerCase().includes('not found')) {
                    errorMessage = 'Usuario incorrecto o no existe';
                } else if (errorMessage.toLowerCase().includes('contraseña') || 
                           errorMessage.toLowerCase().includes('password') ||
                           errorMessage.toLowerCase().includes('credentials') ||
                           errorMessage.toLowerCase().includes('incorrect')) {
                    errorMessage = 'Contraseña incorrecta';
                } else if (response.status === 401) {
                    errorMessage = 'Credenciales incorrectas';
                } else if (response.status === 404) {
                    errorMessage = 'Usuario no encontrado';
                }
                
                throw new Error(errorMessage);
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
                const urlParams = new URLSearchParams(window.location.search);
                const redirectTo = urlParams.get('redirect');
                
                if (redirectTo) {
                    window.location.href = redirectTo;
                    return;
                }
                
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
            
            // Mostrar mensaje específico
            if (error.message.includes('Usuario incorrecto') || error.message.includes('Usuario no encontrado')) {
                // Limpiar ambos campos para usuario incorrecto
                document.getElementById('loginEmail').value = '';
                document.getElementById('loginPassword').value = '';
                showToast('Usuario incorrecto o no existe', 'danger');
                document.getElementById('loginEmail').focus();
            } else if (error.message.includes('Contraseña incorrecta') || error.message.includes('Credenciales incorrectas')) {
                // Limpiar solo la contraseña
                document.getElementById('loginPassword').value = '';
                showToast('Contraseña incorrecta', 'danger');
                document.getElementById('loginPassword').focus();
            } else {
                // Error genérico
                showToast(error.message || 'Error al iniciar sesión', 'danger');
            }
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

            let data;
            try {
                data = await response.json();
                console.log('Datos registro:', data);
            } catch (jsonError) {
                throw new Error('Respuesta inválida del servidor');
            }

            if (!response.ok) {
                let errorMessage = data?.message || data?.error || `Error en el registro: ${response.status}`;
                throw new Error(errorMessage);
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

            // Mostrar mensaje especial de registro exitoso
            showToast('¡Registro exitoso! Se ha enviado un email de bienvenida a tu correo.', 'success');
            
            // Redirigir después de un breve delay para que el usuario vea el mensaje
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 3000);
            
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