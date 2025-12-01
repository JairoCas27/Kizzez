class CajeroModule {
    constructor() {
        this.carrito = [];
        this.productos = [];
        this.clientes = [];
        this.clienteSeleccionado = null;
        this.pedidos = [];
        this.init();
    }
    
    init() {
        this.checkAuthentication();
        this.loadProducts();
        this.loadClients();
        this.setupEventListeners();
        this.updateDateTime();
        
        setInterval(() => this.updateDateTime(), 1000);
    }
    
    checkAuthentication() {
        const token = localStorage.getItem('authToken');
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        
        console.log('Token:', token ? 'Presente' : 'Ausente');
        console.log('Usuario:', user);
        
        if (!token || (user.role !== 'CAJERO' && user.role !== 'ADMIN')) {
            console.error('No autenticado o rol incorrecto. Redirigiendo...');
            window.location.href = 'login.html';
            return;
        }

        document.getElementById('userRoleDisplay').textContent = user.role;
        if (user.role === 'ADMIN') {
            document.getElementById('admin-link').style.display = 'inline-block';
        }
    }
    
    setupEventListeners() {
        const searchInput = document.getElementById('buscar');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.filterProducts(e.target.value);
            });
        }
        
        const clearBtn = document.getElementById('limpiar-busqueda');
        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                searchInput.value = '';
                this.filterProducts('');
            });
        }
        
        const tipoClienteSelect = document.getElementById('tipoCliente');
        if (tipoClienteSelect) {
            tipoClienteSelect.addEventListener('change', (e) => {
                this.onTipoClienteChange(e.target.value);
            });
        }
        
        const clienteInput = document.getElementById('cliente');
        if (clienteInput) {
            clienteInput.addEventListener('change', (e) => {
                this.onClienteSelect(e.target.value);
            });
        }
        
        const paymentMethodSelect = document.getElementById('paymentMethod');
        if (paymentMethodSelect) {
            paymentMethodSelect.addEventListener('change', (e) => {
                this.onPaymentMethodChange(e.target.value);
            });
        }
        
        const cashAmountInput = document.getElementById('cashAmount');
        if (cashAmountInput) {
            cashAmountInput.addEventListener('input', (e) => {
                this.calculateChange();
            });
        }
        
        const clearCartBtn = document.getElementById('limpiar-carrito');
        if (clearCartBtn) {
            clearCartBtn.addEventListener('click', () => {
                this.clearCart();
            });
        }
        
        const processBtn = document.getElementById('cobrar');
        if (processBtn) {
            processBtn.addEventListener('click', () => {
                this.processPayment();
            });
        }

        // Nuevos event listeners para gestión de pedidos
        const verPedidosBtn = document.getElementById('ver-pedidos-btn');
        if (verPedidosBtn) {
            verPedidosBtn.addEventListener('click', () => {
                this.mostrarSeccionPedidos();
            });
        }

        const volverACajeroBtn = document.getElementById('volver-a-cajero');
        if (volverACajeroBtn) {
            volverACajeroBtn.addEventListener('click', () => {
                this.ocultarSeccionPedidos();
            });
        }

        const filtroNombre = document.getElementById('filtro-nombre-pedidos');
        if (filtroNombre) {
            filtroNombre.addEventListener('input', () => {
                this.filtrarPedidos();
            });
        }

        const filtroFecha = document.getElementById('filtro-fecha-pedidos');
        if (filtroFecha) {
            filtroFecha.addEventListener('change', () => {
                this.filtrarPedidos();
            });
        }

        const limpiarFiltrosBtn = document.getElementById('limpiar-filtros-pedidos');
        if (limpiarFiltrosBtn) {
            limpiarFiltrosBtn.addEventListener('click', () => {
                this.limpiarFiltrosPedidos();
            });
        }
    }
    
    onTipoClienteChange(tipo) {
        const walkinSection = document.getElementById('clienteWalkin');
        const registeredSection = document.getElementById('clienteRegistered');
        
        if (tipo === 'walkin') {
            walkinSection.style.display = 'block';
            registeredSection.style.display = 'none';
            this.clearClienteData();
        } else {
            walkinSection.style.display = 'none';
            registeredSection.style.display = 'block';
            document.getElementById('customerName').value = '';
            document.getElementById('customerDni').value = '';
            document.getElementById('customerPhone').value = '';
            document.getElementById('customerEmail').value = '';
        }
    }
    
    onPaymentMethodChange(metodo) {
        const cashSection = document.getElementById('cashSection');
        const changeSection = document.getElementById('cashChangeSection');
        
        if (metodo === 'EFECTIVO') {
            cashSection.style.display = 'block';
            changeSection.style.display = 'block';
            this.calculateChange();
        } else {
            cashSection.style.display = 'none';
            changeSection.style.display = 'none';
        }
    }
    
    calculateChange() {
        const total = this.carrito.reduce((sum, item) => sum + item.subtotal, 0) * 1.18;
        const cashAmount = parseFloat(document.getElementById('cashAmount').value) || 0;
        const change = cashAmount - total;
        
        const cashReceivedElement = document.getElementById('cashReceived');
        const cashChangeElement = document.getElementById('cashChange');
        
        if (cashReceivedElement) cashReceivedElement.textContent = `S/ ${cashAmount.toFixed(2)}`;
        if (cashChangeElement) {
            cashChangeElement.textContent = `S/ ${Math.max(0, change).toFixed(2)}`;
            
            if (change < 0) {
                cashChangeElement.classList.remove('text-info');
                cashChangeElement.classList.add('text-danger');
            } else {
                cashChangeElement.classList.remove('text-danger');
                cashChangeElement.classList.add('text-info');
            }
        }
    }
    
    async loadProducts() {
        try {
            console.log('Cargando productos...');
            this.productos = await ApiClient.get(API_CONFIG.PRODUCTS.AVAILABLE);
            console.log('Productos cargados:', this.productos.length);
            this.renderProducts();
        } catch (error) {
            console.error('Error loading products:', error);
            this.showToast('Error al cargar productos', 'danger');
        }
    }
    
    async loadClients() {
        try {
            console.log('Cargando clientes...');
            
            // Intentar cargar clientes usando el endpoint específico
            try {
                // Primero intentar con el endpoint específico de clientes
                const clients = await ApiClient.get(API_CONFIG.USERS.CLIENTS);
                this.clientes = clients.filter(user => 
                    (user.role === 'CLIENTE' || user.role === 'USER') && user.isActive
                );
                console.log('Clientes cargados via endpoint clients:', this.clientes.length);
            } catch (firstError) {
                console.warn('Endpoint clients no disponible, intentando endpoint base...', firstError);
                
                // Si falla, intentar con el endpoint base (para admins)
                try {
                    const users = await ApiClient.get(API_CONFIG.USERS.BASE);
                    this.clientes = users.filter(user => 
                        (user.role === 'CLIENTE' || user.role === 'USER') && user.isActive
                    );
                    console.log('Clientes cargados via endpoint base:', this.clientes.length);
                } catch (secondError) {
                    console.warn('No se pudieron cargar los clientes (posible problema de permisos):', secondError);
                    this.clientes = [];
                    this.showToast('No se pueden cargar clientes registrados. Use cliente casual.', 'warning');
                }
            }
            
            this.renderClientDatalist();
            
        } catch (error) {
            console.error('Error loading clients:', error);
            this.clientes = [];
            this.showToast('No se pueden cargar clientes registrados. Use cliente casual.', 'warning');
        }
    }
    
    renderClientDatalist() {
        const datalist = document.getElementById('clientes-lista');
        if (!datalist) return;
        
        datalist.innerHTML = '';
        
        this.clientes.forEach(cliente => {
            const option = document.createElement('option');
            option.value = `${cliente.firstName} ${cliente.lastName}`;
            option.setAttribute('data-id', cliente.id);
            option.setAttribute('data-dni', cliente.dni || '');
            option.setAttribute('data-phone', cliente.phone || '');
            option.setAttribute('data-email', cliente.email || '');
            datalist.appendChild(option);
        });
    }
    
    onClienteSelect(selectedValue) {
        const datalist = document.getElementById('clientes-lista');
        const options = datalist.getElementsByTagName('option');
        
        let clienteEncontrado = null;
        
        for (let option of options) {
            if (option.value === selectedValue) {
                clienteEncontrado = {
                    id: option.getAttribute('data-id'),
                    nombre: option.value,
                    dni: option.getAttribute('data-dni'),
                    telefono: option.getAttribute('data-phone'),
                    email: option.getAttribute('data-email')
                };
                break;
            }
        }
        
        if (clienteEncontrado) {
            this.clienteSeleccionado = clienteEncontrado;
            document.getElementById('customerName').value = clienteEncontrado.nombre;
            document.getElementById('customerDni').value = clienteEncontrado.dni || '';
            document.getElementById('customerPhone').value = clienteEncontrado.telefono || '';
            document.getElementById('customerEmail').value = clienteEncontrado.email || '';
            this.showToast(`Cliente ${clienteEncontrado.nombre} seleccionado`, 'success');
        } else {
            this.clearClienteData();
        }
    }
    
    clearClienteData() {
        this.clienteSeleccionado = null;
        document.getElementById('cliente').value = '';
    }
    
    renderProducts() {
        const container = document.getElementById('productos');
        if (!container) return;
        
        if (this.productos.length === 0) {
            container.innerHTML = `
                <div class="col-12 text-center">
                    <div class="alert alert-warning">
                        <i class="bi bi-exclamation-triangle me-2"></i>
                        No hay productos disponibles
                    </div>
                </div>
            `;
            return;
        }
        
        container.innerHTML = this.productos.map(producto => {
            const stockStatus = this.getStockStatus(producto.stockQuantity);
            
            return `
                <div class="col-xl-3 col-lg-4 col-md-6">
                    <div class="producto-card" data-product-id="${producto.id}">
                        <div class="producto-imagen">
                            ${producto.imageUrl ? 
                                `<img src="${producto.imageUrl}" alt="${producto.name}" 
                                      onerror="this.src='src/img/contenido/default_product.jpg'">` : 
                                `<div class="no-imagen text-muted">
                                    <i class="bi bi-cup-hot fs-1"></i>
                                 </div>`
                            }
                        </div>
                        <div class="producto-info">
                            <h3 class="producto-nombre">${producto.name}</h3>
                            <p class="producto-descripcion">${producto.description || 'Producto de calidad premium'}</p>
                            <div class="producto-precio-stock">
                                <span class="producto-precio">S/ ${parseFloat(producto.price).toFixed(2)}</span>
                                <span class="producto-stock ${stockStatus.class}">${stockStatus.text}</span>
                            </div>
                            <button class="btn-agregar" 
                                    onclick="cajeroModule.addToCart(${producto.id})"
                                    ${producto.stockQuantity <= 0 ? 'disabled' : ''}>
                                <i class="bi bi-plus-circle"></i> 
                                ${producto.stockQuantity <= 0 ? 'Agotado' : 'Agregar'}
                            </button>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }
    
    getStockStatus(stock) {
        if (stock === 0 || stock === null) {
            return { class: 'stock-agotado', text: 'Agotado' };
        } else if (stock <= 5) {
            return { class: 'stock-bajo', text: `${stock} disp.` };
        } else {
            return { class: 'stock-disponible', text: 'En stock' };
        }
    }
    
    filterProducts(searchTerm) {
        const term = searchTerm.toLowerCase();
        const cards = document.querySelectorAll('.producto-card');
        
        cards.forEach(card => {
            const productId = parseInt(card.dataset.productId);
            const producto = this.productos.find(p => p.id === productId);
            const shouldShow = producto && (
                producto.name.toLowerCase().includes(term) ||
                producto.description?.toLowerCase().includes(term) ||
                (producto.categoryName && producto.categoryName.toLowerCase().includes(term))
            );
            card.parentElement.style.display = shouldShow ? 'block' : 'none';
        });
    }
    
    addToCart(productId) {
        const producto = this.productos.find(p => p.id === productId);
        if (!producto) {
            this.showToast('Producto no encontrado', 'warning');
            return;
        }
        
        if (producto.stockQuantity <= 0) {
            this.showToast('Producto sin stock', 'warning');
            return;
        }
        
        const existingItem = this.carrito.find(item => item.id === productId);
        
        if (existingItem) {
            if (existingItem.quantity < producto.stockQuantity) {
                existingItem.quantity += 1;
                existingItem.subtotal = existingItem.quantity * parseFloat(producto.price);
            } else {
                this.showToast('No hay suficiente stock disponible', 'warning');
                return;
            }
        } else {
            this.carrito.push({
                id: producto.id,
                name: producto.name,
                price: parseFloat(producto.price),
                quantity: 1,
                subtotal: parseFloat(producto.price)
            });
        }
        
        this.renderCart();
        this.showToast(`${producto.name} agregado al carrito`, 'success');
    }
    
    removeFromCart(productId) {
        this.carrito = this.carrito.filter(item => item.id !== productId);
        this.renderCart();
        this.showToast('Producto removido del carrito', 'info');
    }
    
    updateQuantity(productId, newQuantity) {
        const item = this.carrito.find(item => item.id === productId);
        const producto = this.productos.find(p => p.id === productId);
        
        if (!item || !producto) return;
        
        if (newQuantity <= 0) {
            this.removeFromCart(productId);
            return;
        }
        
        if (newQuantity > producto.stockQuantity) {
            this.showToast('No hay suficiente stock disponible', 'warning');
            return;
        }
        
        item.quantity = newQuantity;
        item.subtotal = newQuantity * item.price;
        this.renderCart();
    }
    
    clearCart() {
        if (this.carrito.length === 0) {
            this.showToast('El carrito ya está vacío', 'info');
            return;
        }
        
        if (confirm('¿Está seguro de que desea limpiar el carrito?')) {
            this.carrito = [];
            this.renderCart();
            this.showToast('Carrito limpiado', 'info');
        }
    }
    
    renderCart() {
        const cartContainer = document.getElementById('lista-carrito');
        if (!cartContainer) return;
        
        if (this.carrito.length === 0) {
            cartContainer.innerHTML = `
                <div class="text-center text-muted py-4">
                    <i class="bi bi-cart-x fs-1 d-block mb-2"></i>
                    <p class="mb-0">El carrito está vacío</p>
                </div>
            `;
        } else {
            cartContainer.innerHTML = this.carrito.map(item => `
                <div class="carrito-item">
                    <div class="carrito-item-info">
                        <span class="carrito-item-nombre">${item.name}</span>
                        <span class="carrito-item-precio">S/ ${item.price.toFixed(2)} c/u</span>
                    </div>
                    <div class="carrito-item-controls">
                        <button class="btn-cantidad" onclick="cajeroModule.updateQuantity(${item.id}, ${item.quantity - 1})">-</button>
                        <span class="carrito-item-cantidad">${item.quantity}</span>
                        <button class="btn-cantidad" onclick="cajeroModule.updateQuantity(${item.id}, ${item.quantity + 1})">+</button>
                        <button class="btn-eliminar" onclick="cajeroModule.removeFromCart(${item.id})">
                            <i class="bi bi-trash"></i>
                        </button>
                    </div>
                    <div class="carrito-item-subtotal">
                        S/ ${item.subtotal.toFixed(2)}
                    </div>
                </div>
            `).join('');
        }
        
        this.updateTotals();
        this.calculateChange();
    }
    
    updateTotals() {
        const subtotal = this.carrito.reduce((sum, item) => sum + item.subtotal, 0);
        const igv = subtotal * 0.18;
        const total = subtotal + igv;
        
        const subtotalElement = document.getElementById('subtotal');
        const igvElement = document.getElementById('igv');
        const totalElement = document.getElementById('total');
        
        if (subtotalElement) subtotalElement.textContent = `S/ ${subtotal.toFixed(2)}`;
        if (igvElement) igvElement.textContent = `S/ ${igv.toFixed(2)}`;
        if (totalElement) totalElement.textContent = `S/ ${total.toFixed(2)}`;
    }
    
    validateForm() {
        const customerName = document.getElementById('customerName').value.trim();
        const paymentMethod = document.getElementById('paymentMethod').value;
        const cashAmount = parseFloat(document.getElementById('cashAmount').value) || 0;
        const total = this.carrito.reduce((sum, item) => sum + item.subtotal, 0) * 1.18;
        
        if (!customerName) {
            this.showToast('Por favor ingrese el nombre del cliente', 'warning');
            document.getElementById('customerName').focus();
            return false;
        }
        
        if (!paymentMethod) {
            this.showToast('Por favor seleccione un método de pago', 'warning');
            document.getElementById('paymentMethod').focus();
            return false;
        }
        
        if (paymentMethod === 'EFECTIVO' && cashAmount < total) {
            this.showToast('El monto recibido es menor al total a pagar', 'warning');
            document.getElementById('cashAmount').focus();
            return false;
        }
        
        if (this.carrito.length === 0) {
            this.showToast('El carrito está vacío', 'warning');
            return false;
        }
        
        return true;
    }
    
    async processPayment() {
        if (!this.validateForm()) return;

        const customerName = document.getElementById('customerName').value.trim();
        const customerDni = document.getElementById('customerDni').value.trim();
        const customerPhone = document.getElementById('customerPhone').value.trim();
        const customerEmail = document.getElementById('customerEmail').value.trim();
        const paymentMethod = document.getElementById('paymentMethod').value;

        // Preparar datos de la venta
        const ventaData = {
            customerName: customerName,
            customerDni: customerDni || null,
            customerPhone: customerPhone || null,
            customerEmail: customerEmail || null,
            paymentMethod: paymentMethod,
            orderItems: this.carrito.map(item => ({
                productId: item.id,
                quantity: item.quantity,
                unitPrice: item.price
            })),
            carrito: this.carrito // Guardar carrito por si hay error
        };

        // Agregar userId si es cliente registrado
        if (this.clienteSeleccionado) {
            ventaData.userId = parseInt(this.clienteSeleccionado.id);
            if (!ventaData.customerEmail && this.clienteSeleccionado.email) {
                ventaData.customerEmail = this.clienteSeleccionado.email;
            }
        }

        try {
            const btnCobrar = document.getElementById('cobrar');
            const originalText = btnCobrar.innerHTML;
            btnCobrar.innerHTML = '<i class="bi bi-arrow-repeat spinner"></i> Procesando...';
            btnCobrar.disabled = true;

            console.log('📤 Enviando orden al servidor:', ventaData);

            // Guardar datos en localStorage antes de redirigir
            localStorage.setItem('ventaEnProceso', JSON.stringify(ventaData));
            
            // Redirigir inmediatamente a la página de éxito/error
            window.location.href = 'exitoVenta.html';
            
        } catch (error) {
            console.error('💥 Error antes de redirigir:', error);
            // En caso de error, igual redirigir pero con estado de error
            localStorage.setItem('ventaEnProceso', JSON.stringify({
                error: true,
                errorMessage: error.message
            }));
            window.location.href = 'exitoVenta.html';
        }
    }

    showSuccessModal(orderDetails) {
        // Llenar la información en el modal
        document.getElementById('modalOrderNumber').textContent = orderDetails.orderNumber;
        document.getElementById('modalCustomerName').textContent = orderDetails.customerName;
        document.getElementById('modalTotalAmount').textContent = `S/ ${parseFloat(orderDetails.totalAmount).toFixed(2)}`;
        document.getElementById('modalPaymentMethod').textContent = this.getPaymentMethodText(orderDetails.paymentMethod);
        
        // Configurar el botón de descarga
        const downloadBtn = document.getElementById('downloadBoletaBtn');
        downloadBtn.onclick = () => {
            this.descargarBoleta(orderDetails.orderId);
        };
        
        // Mostrar el modal
        const successModal = new bootstrap.Modal(document.getElementById('successModal'));
        successModal.show();
        
        // Configurar evento para cuando se cierre el modal
        const modalElement = document.getElementById('successModal');
        modalElement.addEventListener('hidden.bs.modal', () => {
            // Limpiar eventos
            downloadBtn.onclick = null;
        });
    }

    getPaymentMethodText(method) {
        const methods = {
            'EFECTIVO': 'Efectivo',
            'TARJETA': 'Tarjeta Débito/Crédito',
            'YAPE': 'Yape',
            'PLIN': 'Plin',
            'TRANSFERENCIA': 'Transferencia'
        };
        return methods[method] || method;
    }
    
    async descargarBoleta(orderId) {
        try {
            this.showToast('📄 Generando boleta PDF...', 'info');
            
            const response = await fetch(`${API_CONFIG.BASE_URL}/orders/${orderId}/boleta`, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
                    'Content-Type': 'application/json'
                }
            });
            
            if (response.ok) {
                const blob = await response.blob();
                
                // Verificar que sea un PDF
                if (blob.type !== 'application/pdf') {
                    throw new Error('El archivo recibido no es un PDF válido');
                }
                
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.style.display = 'none';
                a.href = url;
                a.download = `boleta_${orderId}.pdf`;
                document.body.appendChild(a);
                a.click();
                window.URL.revokeObjectURL(url);
                document.body.removeChild(a);
                
                this.showToast('✅ Boleta descargada correctamente', 'success');
                return true;
            } else {
                const errorText = await response.text();
                console.error('Error del servidor:', errorText);
                throw new Error(`Error ${response.status}: ${response.statusText}`);
            }
        } catch (error) {
            console.error('Error descargando boleta:', error);
            this.showToast(`❌ Error al descargar boleta: ${error.message}`, 'danger');
            return false;
        }
    }
    
    updateDateTime() {
        const now = new Date();
        const dateTimeElement = document.getElementById('currentDateTime');
        if (dateTimeElement) {
            dateTimeElement.textContent = now.toLocaleString('es-PE', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit'
            });
        }
    }
    
    showToast(message, type = 'info') {
        // Verificar si Bootstrap está disponible
        if (typeof bootstrap === 'undefined') {
            console.log('Toast (Bootstrap no disponible):', message);
            // Mostrar alerta simple como fallback
            alert(message);
            return;
        }

        const toastContainer = document.getElementById('toast-container');
        if (!toastContainer) {
            console.log('Toast (container no encontrado):', message);
            return;
        }
        
        const toastId = 'toast-' + Date.now();
        
        const toastEl = document.createElement('div');
        toastEl.className = `toast align-items-center text-bg-${type} border-0`;
        toastEl.setAttribute('role', 'alert');
        toastEl.setAttribute('aria-live', 'assertive');
        toastEl.setAttribute('aria-atomic', 'true');
        toastEl.id = toastId;
        
        const icon = this.getToastIcon(type);
        
        toastEl.innerHTML = `
            <div class="d-flex">
                <div class="toast-body">
                    <i class="bi ${icon} me-2"></i>
                    ${message}
                </div>
                <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
            </div>
        `;
        
        toastContainer.appendChild(toastEl);
        
        try {
            const toast = new bootstrap.Toast(toastEl, { 
                delay: type === 'danger' ? 5000 : 3000 
            });
            toast.show();
            
            toastEl.addEventListener('hidden.bs.toast', function() {
                if (toastContainer.contains(toastEl)) {
                    toastContainer.removeChild(toastEl);
                }
            });
        } catch (error) {
            console.error('Error al mostrar toast:', error);
        }
    }
    
    getToastIcon(type) {
        const icons = {
            success: 'bi-check-circle-fill',
            danger: 'bi-exclamation-triangle-fill',
            warning: 'bi-exclamation-circle-fill',
            info: 'bi-info-circle-fill'
        };
        return icons[type] || 'bi-info-circle-fill';
    }

    // ========== GESTIÓN DE PEDIDOS ==========

    mostrarSeccionPedidos() {
        document.querySelector('main').style.display = 'none';
        document.getElementById('pedidos-section').style.display = 'block';
        this.cargarPedidos();
    }

    ocultarSeccionPedidos() {
        document.getElementById('pedidos-section').style.display = 'none';
        document.querySelector('main').style.display = 'block';
    }

    async cargarPedidos() {
        try {
            console.log('Cargando pedidos...');
            
            // Verificar si AdminAPI está disponible, si no, usar ApiClient directamente
            if (typeof AdminAPI !== 'undefined') {
                this.pedidos = await AdminAPI.getOrders();
            } else {
                console.warn('AdminAPI no disponible, usando ApiClient directamente');
                this.pedidos = await ApiClient.get(API_CONFIG.ORDERS.BASE);
            }
            
            console.log('Pedidos cargados:', this.pedidos.length);
            this.renderizarPedidos();
            this.showToast('Pedidos cargados correctamente', 'success');
        } catch (error) {
            console.error('Error al cargar pedidos:', error);
            this.showToast('Error al cargar los pedidos: ' + error.message, 'danger');
        }
    }

    renderizarPedidos() {
        this.renderizarTablaPedidosPendientes();
        this.renderizarTablaPedidosCompletados();
    }

    renderizarTablaPedidosPendientes() {
        const tbody = document.getElementById('tabla-pedidos-pendientes');
        if (!tbody) return;

        const pedidosPendientes = this.pedidos.filter(pedido => 
            pedido.status === 'PENDING' || pedido.status === 'pending'
        );

        if (pedidosPendientes.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="5" class="text-center py-4 text-muted">
                        <i class="bi bi-inbox display-4 d-block mb-2"></i>
                        No hay pedidos pendientes
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = '';

        pedidosPendientes.forEach(pedido => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>#${pedido.orderNumber || pedido.id}</td>
                <td>${pedido.customerName || 'Cliente'}</td>
                <td>S/ ${(pedido.totalAmount || 0).toFixed(2)}</td>
                <td>${this.formatDateTime(pedido.createdAt)}</td>
                <td>
                    <button class="btn btn-sm btn-success btn-completar-pedido" data-id="${pedido.id}">
                        <i class="bi bi-check-circle me-1"></i> Completar
                    </button>
                    <button class="btn btn-sm btn-info btn-ver-pedido" data-id="${pedido.id}">
                        <i class="bi bi-eye me-1"></i> Ver
                    </button>
                    <button class="btn btn-sm btn-warning btn-descargar-boleta" data-id="${pedido.id}">
                        <i class="bi bi-download me-1"></i> Boleta
                    </button>
                </td>
            `;
            tbody.appendChild(tr);
        });

        // Agregar event listeners a los botones
        this.agregarEventListenersPedidos();
    }

    renderizarTablaPedidosCompletados() {
        const tbody = document.getElementById('tabla-pedidos-completados');
        if (!tbody) return;

        const pedidosCompletados = this.pedidos.filter(pedido => 
            pedido.status === 'COMPLETED' || pedido.status === 'completed'
        );

        if (pedidosCompletados.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="5" class="text-center py-4 text-muted">
                        <i class="bi bi-check-circle display-4 d-block mb-2"></i>
                        No hay pedidos completados
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = '';

        pedidosCompletados.forEach(pedido => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>#${pedido.orderNumber || pedido.id}</td>
                <td>${pedido.customerName || 'Cliente'}</td>
                <td>S/ ${(pedido.totalAmount || 0).toFixed(2)}</td>
                <td>${this.formatDateTime(pedido.createdAt)}</td>
                <td>
                    <button class="btn btn-sm btn-secondary btn-ver-pedido" data-id="${pedido.id}">
                        <i class="bi bi-eye me-1"></i> Ver
                    </button>
                    <button class="btn btn-sm btn-warning btn-descargar-boleta" data-id="${pedido.id}">
                        <i class="bi bi-download me-1"></i> Boleta
                    </button>
                </td>
            `;
            tbody.appendChild(tr);
        });

        // Agregar event listeners a los botones de ver
        this.agregarEventListenersPedidos();
    }

    agregarEventListenersPedidos() {
        // Botones completar pedido
        document.querySelectorAll('.btn-completar-pedido').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const pedidoId = e.target.closest('.btn-completar-pedido').getAttribute('data-id');
                this.completarPedido(pedidoId);
            });
        });

        // Botones ver pedido
        document.querySelectorAll('.btn-ver-pedido').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const pedidoId = e.target.closest('.btn-ver-pedido').getAttribute('data-id');
                this.verDetallePedido(pedidoId);
            });
        });

        // Botones descargar boleta
        document.querySelectorAll('.btn-descargar-boleta').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const pedidoId = e.target.closest('.btn-descargar-boleta').getAttribute('data-id');
                this.descargarBoletaPedido(pedidoId);
            });
        });
    }

    async completarPedido(pedidoId) {
        try {
            console.log('Completando pedido:', pedidoId);
            
            let resultado;
            if (typeof AdminAPI !== 'undefined') {
                resultado = await AdminAPI.updateOrderStatus(pedidoId, 'COMPLETED');
            } else {
                // Usar ApiClient directamente si AdminAPI no está disponible
                const url = `${API_CONFIG.ORDERS.UPDATE_STATUS(pedidoId)}?status=COMPLETED`;
                resultado = await ApiClient.put(url);
            }
            
            this.showToast('Pedido marcado como completado', 'success');
            
            // Recargar los pedidos para actualizar las tablas
            await this.cargarPedidos();
            
            // Registrar actividad
            try {
                if (typeof AdminAPI !== 'undefined') {
                    await AdminAPI.logActivity({
                        action: 'completó un pedido',
                        details: `Pedido #${pedidoId} marcado como completado`,
                        userName: JSON.parse(localStorage.getItem('user')).username || 'Cajero'
                    });
                }
            } catch (logError) {
                console.warn('No se pudo registrar la actividad:', logError);
            }
            
        } catch (error) {
            console.error('Error al completar pedido:', error);
            this.showToast('Error al completar el pedido: ' + error.message, 'danger');
        }
    }

    async verDetallePedido(pedidoId) {
        try {
            console.log('Obteniendo detalle del pedido:', pedidoId);
            
            let pedido;
            if (typeof AdminAPI !== 'undefined') {
                pedido = await AdminAPI.getOrderById(pedidoId);
            } else {
                pedido = await ApiClient.get(API_CONFIG.ORDERS.BY_ID(pedidoId));
            }
            
            this.mostrarModalDetallePedido(pedido);
        } catch (error) {
            console.error('Error al obtener pedido:', error);
            this.showToast('Error al cargar el pedido: ' + error.message, 'danger');
        }
    }

    async descargarBoletaPedido(pedidoId) {
        try {
            console.log('Descargando boleta para pedido:', pedidoId);
            
            if (typeof AdminAPI !== 'undefined') {
                await AdminAPI.downloadBoleta(pedidoId);
            } else {
                await ApiClient.downloadFile(
                    API_CONFIG.BOLETAS.DOWNLOAD(pedidoId), 
                    `boleta_${pedidoId}.pdf`
                );
            }
            
            this.showToast('Boleta descargada correctamente', 'success');
            
            // Registrar actividad
            try {
                if (typeof AdminAPI !== 'undefined') {
                    await AdminAPI.logActivity({
                        action: 'descargó boleta',
                        details: `Boleta del pedido #${pedidoId}`,
                        userName: JSON.parse(localStorage.getItem('user')).username || 'Cajero'
                    });
                }
            } catch (logError) {
                console.warn('No se pudo registrar la actividad:', logError);
            }
            
        } catch (error) {
            console.error('Error al descargar boleta:', error);
            this.showToast('Error al descargar la boleta: ' + error.message, 'danger');
        }
    }

    mostrarModalDetallePedido(pedido) {
        const modalTitle = document.getElementById('pedidoDetalleModalLabel');
        const modalContent = document.getElementById('pedidoDetalleContent');
        
        modalTitle.textContent = `Detalles del Pedido #${pedido.orderNumber || pedido.id}`;
        
        let itemsHtml = '';
        if (pedido.orderItems && pedido.orderItems.length > 0) {
            itemsHtml = pedido.orderItems.map(item => `
                <div class="d-flex justify-content-between border-bottom pb-2 mb-2">
                    <div>
                        <strong>${item.productName || `Producto ${item.productId}`}</strong>
                        <br>
                        <small class="text-muted">Cantidad: ${item.quantity} x S/ ${(item.unitPrice || 0).toFixed(2)}</small>
                    </div>
                    <div class="text-end">
                        <strong>S/ ${(item.subtotal || 0).toFixed(2)}</strong>
                    </div>
                </div>
            `).join('');
        } else {
            itemsHtml = '<p class="text-muted">No hay items disponibles</p>';
        }
        
        modalContent.innerHTML = `
            <div class="row">
                <div class="col-md-6">
                    <h6>Información del Cliente</h6>
                    <p><strong>Nombre:</strong> ${pedido.customerName || 'No especificado'}</p>
                    <p><strong>DNI:</strong> ${pedido.customerDni || 'No especificado'}</p>
                    <p><strong>Teléfono:</strong> ${pedido.customerPhone || 'No especificado'}</p>
                    <p><strong>Email:</strong> ${pedido.customerEmail || 'No especificado'}</p>
                </div>
                <div class="col-md-6">
                    <h6>Información del Pedido</h6>
                    <p><strong>Fecha:</strong> ${this.formatDateTime(pedido.createdAt)}</p>
                    <p><strong>Método de Pago:</strong> ${this.getPaymentMethodText(pedido.paymentMethod)}</p>
                    <p><strong>Estado:</strong> <span class="badge ${pedido.status === 'COMPLETED' ? 'bg-success' : 'bg-warning'}">${pedido.status === 'COMPLETED' ? 'Completado' : 'Pendiente'}</span></p>
                </div>
            </div>
            
            <hr>
            
            <h6>Productos del Pedido</h6>
            ${itemsHtml}
            
            <div class="row mt-3">
                <div class="col-md-6">
                    <p><strong>Subtotal:</strong> S/ ${((pedido.totalAmount || 0) - (pedido.taxAmount || 0)).toFixed(2)}</p>
                    <p><strong>IGV (18%):</strong> S/ ${(pedido.taxAmount || 0).toFixed(2)}</p>
                </div>
                <div class="col-md-6 text-end">
                    <h4 class="text-success">Total: S/ ${(pedido.totalAmount || 0).toFixed(2)}</h4>
                </div>
            </div>
        `;
        
        // Verificar si Bootstrap está disponible antes de mostrar el modal
        if (typeof bootstrap !== 'undefined') {
            const modal = new bootstrap.Modal(document.getElementById('pedidoDetalleModal'));
            modal.show();
        } else {
            console.error('Bootstrap no disponible para mostrar el modal');
            // Mostrar contenido en consola como fallback
            console.log('Detalles del pedido:', pedido);
        }
    }

    filtrarPedidos() {
        const filtroNombre = document.getElementById('filtro-nombre-pedidos').value.toLowerCase();
        const filtroFecha = document.getElementById('filtro-fecha-pedidos').value;

        this.filtrarTablaPedidos('tabla-pedidos-pendientes', filtroNombre, filtroFecha);
        this.filtrarTablaPedidos('tabla-pedidos-completados', filtroNombre, filtroFecha);
    }

    filtrarTablaPedidos(tablaId, filtroNombre, filtroFecha) {
        const tbody = document.getElementById(tablaId);
        if (!tbody) return;

        const filas = tbody.getElementsByTagName('tr');
        
        for (let fila of filas) {
            // Saltar la fila de "no hay pedidos"
            if (fila.cells.length === 1) continue;
            
            const nombre = fila.cells[1].textContent.toLowerCase();
            const fecha = fila.cells[3].textContent;

            const coincideNombre = nombre.includes(filtroNombre);
            const coincideFecha = !filtroFecha || fecha.includes(filtroFecha);

            fila.style.display = (coincideNombre && coincideFecha) ? '' : 'none';
        }
    }

    limpiarFiltrosPedidos() {
        document.getElementById('filtro-nombre-pedidos').value = '';
        document.getElementById('filtro-fecha-pedidos').value = '';
        this.filtrarPedidos();
        this.showToast('Filtros limpiados', 'info');
    }

    formatDateTime(dateString) {
        if (!dateString) return '-';
        try {
            const date = new Date(dateString);
            return date.toLocaleDateString('es-ES') + ' ' + date.toLocaleTimeString('es-ES', { 
                hour: '2-digit', 
                minute: '2-digit' 
            });
        } catch (e) {
            return '-';
        }
    }
}

// Inicialización mejorada con verificación de dependencias
let cajeroModule;

function inicializarCajero() {
    // Verificar dependencias críticas
    if (typeof bootstrap === 'undefined') {
        console.error('Bootstrap no está cargado');
        // Podemos intentar recargarlo o mostrar un mensaje al usuario
    }
    
    if (typeof ApiClient === 'undefined') {
        console.error('ApiClient no está definido');
        return;
    }
    
    if (typeof API_CONFIG === 'undefined') {
        console.error('API_CONFIG no está definido');
        return;
    }
    
    try {
        cajeroModule = new CajeroModule();
        console.log('Módulo Cajero inicializado correctamente');
    } catch (error) {
        console.error('Error al inicializar el módulo Cajero:', error);
    }
}

// Intentar inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM cargado, inicializando Cajero...');
    
    // Esperar un poco para asegurar que todas las dependencias estén cargadas
    setTimeout(inicializarCajero, 100);
});

// También intentar inicializar si la página se carga después
window.addEventListener('load', function() {
    console.log('Página completamente cargada');
    if (!cajeroModule) {
        inicializarCajero();
    }
});

// Manejo de errores globales
window.addEventListener('error', function(e) {
    console.error('Error global:', e.error);
    console.error('En archivo:', e.filename, 'línea:', e.lineno);
});