// scriptUsuario.js - VERSIÓN SIN GESTIÓN DE PEDIDOS
class UsuarioPage {
    constructor() {
        this.user = null;
        this.init();
    }
    
    init() {
        // Verificar autenticación al cargar
        if (!userManager.isAuthenticated()) {
            window.location.href = 'login.html';
            return;
        }
        
        // Cargar usuario inicial del storage
        this.user = userManager.getUser();
        
        // Iniciar carga de datos frescos y listeners
        this.loadUserData();
        this.setupEventListeners();
        this.setupRealTimeValidation();
    }
    
    async loadUserData() {
        try {
            // 1. Obtener datos frescos del servidor
            const serverData = await ApiClient.get(API_CONFIG.USERS.BY_ID(this.user.id));
            
            console.log("Datos recibidos del servidor:", serverData);
            
            // 2. Fusionar con cuidado para no perder campos importantes
            this.user = { 
                ...this.user,
                ...serverData
            };

            // 3. Normalizar el estado 'activo'
            if (this.user.enabled !== undefined) {
                this.user.active = this.user.enabled;
            } else if (this.user.active !== undefined) {
                this.user.enabled = this.user.active;
            } else {
                this.user.active = true;
                this.user.enabled = true;
            }
            
            // 4. Guardar en localStorage y actualizar UI
            localStorage.setItem('user', JSON.stringify(this.user));
            this.updateUserDisplay();
            this.populateForm();
            
        } catch (error) {
            console.error('Error cargando usuario:', error);
            cartManager.showToast('No se pudieron actualizar los datos recientes', 'warning');
            this.populateForm();
        }
    }
    
    updateUserDisplay() {
        const avatarLarge = document.getElementById('userAvatarLarge');
        const displayName = document.getElementById('userDisplayName');
        const userEmail = document.getElementById('userEmail');
        
        if (avatarLarge) {
            const initial = userManager.getUserInitial(this.user);
            const color = userManager.generateUserColor(this.user.id || this.user.username);
            avatarLarge.innerHTML = initial;
            avatarLarge.style.backgroundColor = color;
        }
        
        if (displayName) {
            displayName.textContent = (this.user.firstName && this.user.lastName) 
                ? `${this.user.firstName} ${this.user.lastName}`
                : this.user.username;
        }
        
        if (userEmail) userEmail.textContent = this.user.email || '';
    }
    
    populateForm() {
        const setValue = (id, value) => {
            const el = document.getElementById(id);
            if (el) el.value = value || '';
        };

        setValue('firstName', this.user.firstName);
        setValue('lastName', this.user.lastName);
        setValue('username', this.user.username);
        setValue('email', this.user.email);
        setValue('phone', this.user.phone);
        setValue('dni', this.user.dni);
    }
    
    setupEventListeners() {
        // Formulario de Perfil
        const profileForm = document.getElementById('profileForm');
        if (profileForm) {
            profileForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.updateProfile();
            });
        }
        
        // Formulario de Contraseña
        const passwordForm = document.getElementById('passwordForm');
        if (passwordForm) {
            passwordForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.changePassword();
            });
        }
        
        // Botón cancelar
        const cancelBtn = document.getElementById('cancelChanges');
        if (cancelBtn) {
            cancelBtn.addEventListener('click', () => this.populateForm());
        }
    }

    setupRealTimeValidation() {
        const emailInput = document.getElementById('email');
        if (emailInput) {
            emailInput.addEventListener('blur', () => this.validateEmail(emailInput.value));
        }
        
        const newPass = document.getElementById('newPassword');
        const confirmPass = document.getElementById('confirmPassword');
        if (newPass && confirmPass) {
            confirmPass.addEventListener('keyup', () => {
                if(newPass.value !== confirmPass.value) {
                    this.showFieldError('confirmPassword', 'Las contraseñas no coinciden');
                } else {
                    this.clearFieldError('confirmPassword');
                }
            });
        }
    }

    async updateProfile() {
        const submitBtn = document.querySelector('#profileForm button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        
        try {
            submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Guardando...';
            submitBtn.disabled = true;

            const formData = {
                firstName: document.getElementById('firstName').value,
                lastName: document.getElementById('lastName').value,
                username: document.getElementById('username').value,
                email: document.getElementById('email').value,
                phone: document.getElementById('phone').value || null,
                dni: document.getElementById('dni').value || null
            };

            if (!formData.username || !formData.email) {
                throw new Error('El usuario y el email son obligatorios');
            }

            const updateData = { ...this.user };
            updateData.firstName = formData.firstName;
            updateData.lastName = formData.lastName;
            updateData.username = formData.username;
            updateData.email = formData.email;
            updateData.phone = formData.phone;
            updateData.dni = formData.dni;

            const currentStatus = (this.user.active !== undefined) ? this.user.active : 
                                  (this.user.enabled !== undefined ? this.user.enabled : true);
            
            updateData.active = currentStatus;
            updateData.enabled = currentStatus;

            delete updateData.password;

            console.log('Enviando actualización:', updateData);

            const response = await ApiClient.put(API_CONFIG.USERS.BY_ID(this.user.id), updateData);

            const finalUserData = response || updateData;
            
            this.user = { ...this.user, ...finalUserData };
            localStorage.setItem('user', JSON.stringify(this.user));
            
            this.updateUserDisplay();
            window.dispatchEvent(new Event('userUpdated'));
            cartManager.showToast('Perfil actualizado correctamente', 'success');

        } catch (error) {
            console.error('Error update:', error);
            let msg = 'Error al actualizar perfil.';
            if (error.message.includes('409')) msg = 'El nombre de usuario o email ya está ocupado.';
            if (error.message.includes('403')) msg = 'No tienes permiso para cambiar el nombre de usuario.';
            cartManager.showToast(msg, 'danger');
        } finally {
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    }

    async changePassword() {
        const currentPassword = document.getElementById('currentPassword').value;
        const newPassword = document.getElementById('newPassword').value;
        const confirmPassword = document.getElementById('confirmPassword').value;

        if (!currentPassword || !newPassword || !confirmPassword) {
            cartManager.showToast('Todos los campos son obligatorios', 'warning');
            return;
        }
        if (newPassword !== confirmPassword) {
            cartManager.showToast('Las contraseñas nuevas no coinciden', 'danger');
            return;
        }
        if (newPassword.length < 6) {
            cartManager.showToast('La contraseña debe tener al menos 6 caracteres', 'warning');
            return;
        }

        const submitBtn = document.querySelector('#passwordForm button[type="submit"]');
        const originalText = submitBtn.innerHTML;

        try {
            submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm"></span>';
            submitBtn.disabled = true;

            const params = new URLSearchParams({
                currentPassword: currentPassword,
                newPassword: newPassword
            });
            
            const url = `${API_CONFIG.USERS.CHANGE_PASSWORD(this.user.id)}?${params.toString()}`;
            
            console.log('Cambiando password en:', url);

            const response = await fetch(`${API_CONFIG.BASE_URL}${url}`, {
                method: 'PUT',
                headers: ApiClient.getHeaders(),
                body: null
            });

            if (!response.ok) {
                const errorText = await response.text();
                let errorMsg = 'Error al cambiar contraseña';
                try {
                    const errorObj = JSON.parse(errorText);
                    errorMsg = errorObj.message || errorMsg;
                } catch(e) { errorMsg = errorText || errorMsg; }
                
                throw new Error(errorMsg);
            }

            document.getElementById('passwordForm').reset();
            cartManager.showToast('Contraseña actualizada correctamente', 'success');

        } catch (error) {
            console.error('Password error:', error);
            let userMsg = 'Error al cambiar la contraseña';
            if(error.message.includes('match') || error.message.includes('incorrect')) {
                userMsg = 'La contraseña actual es incorrecta';
            }
            cartManager.showToast(userMsg, 'danger');
        } finally {
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    }

    // Helpers de validación visual
    validateEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if(!re.test(email)) {
            this.showFieldError('email', 'Email inválido');
            return false;
        }
        this.clearFieldError('email');
        return true;
    }

    showFieldError(id, msg) {
        const el = document.getElementById(id);
        if(el) {
            el.classList.add('is-invalid');
            let fb = el.nextElementSibling;
            if(!fb || !fb.classList.contains('invalid-feedback')) {
                fb = document.createElement('div');
                fb.className = 'invalid-feedback';
                el.parentNode.appendChild(fb);
            }
            fb.textContent = msg;
        }
    }

    clearFieldError(id) {
        const el = document.getElementById(id);
        if(el) el.classList.remove('is-invalid');
    }
}

// Inicialización
document.addEventListener('DOMContentLoaded', () => {
    window.usuarioPage = new UsuarioPage();
});