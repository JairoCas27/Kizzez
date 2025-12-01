// scriptCarrito.js - VERSIÓN MEJORADA CON FLUJO DE COMPRA ONLINE
class CarritoPage {
    constructor() {
        this.cart = [];
        this.appliedDiscount = 0;
        this.init();
    }
    
    init() {
        this.checkAuthentication();
        this.loadCartFromStorage();
        this.setupEventListeners();
        this.renderCartItems();
        this.updateOrderSummary();
        this.setupTabListeners();
    }
    
    setupTabListeners() {
        // Actualizar contador en la pestaña
        const cartPillCount = document.getElementById('cartPillCount');
        if (cartPillCount) {
            cartPillCount.textContent = this.cart.reduce((total, item) => total + item.quantity, 0);
        }
        
        // Cargar pedidos cuando se active la pestaña
        const pedidosTab = document.getElementById('pedidos-tab');
        if (pedidosTab) {
            pedidosTab.addEventListener('click', () => {
                this.loadOrders();
            });
        }
    }
    
    checkAuthentication() {
        if (!userManager.isAuthenticated()) {
            cartManager.showToast('Debes iniciar sesión para ver el carrito', 'warning');
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 2000);
            return;
        }
    }
    
    loadCartFromStorage() {
        this.cart = cartManager.getCart();
        console.log('Carrito cargado:', this.cart);
        
        // DEBUG: Verificar estado del carrito
        console.log('Número de items:', this.cart.length);
        if (this.cart.length === 0) {
            const rawCart = localStorage.getItem('cart');
            console.log('Contenido directo de localStorage:', rawCart);
        }
    }
    
    setupEventListeners() {
        const applyPromoBtn = document.getElementById('applyPromo');
        if (applyPromoBtn) {
            applyPromoBtn.addEventListener('click', () => {
                this.applyPromoCode();
            });
        }
        
        const checkoutBtn = document.getElementById('checkoutBtn');
        if (checkoutBtn) {
            checkoutBtn.addEventListener('click', () => {
                this.proceedToCheckout();
            });
        }
        
        const promoCodeInput = document.getElementById('promoCode');
        if (promoCodeInput) {
            promoCodeInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.applyPromoCode();
                }
            });
        }
    }
    
    renderCartItems() {
        const cartItemsList = document.getElementById('cartItemsList');
        if (!cartItemsList) return;
        
        if (this.cart.length === 0) {
            cartItemsList.innerHTML = `
                <div class="text-center text-white-50 py-5">
                    <i class="bi bi-cart-x fs-1 d-block mb-3"></i>
                    <h5 class="mb-2">Tu carrito está vacío</h5>
                    <p class="mb-3">Agrega algunos productos deliciosos de nuestra carta</p>
                    <a href="carta.html" class="btn btn-warning">Ver Carta</a>
                </div>
            `;
            return;
        }
        
        cartItemsList.innerHTML = this.cart.map(item => {
            const price = this.ensureNumber(item.price);
            const quantity = this.ensureNumber(item.quantity);
            const subtotal = price * quantity;
            
            // LÓGICA DE IMAGEN: Comprobación robusta
            const itemImage = (item.image && item.image !== 'null' && item.image !== 'undefined') ? 
                item.image : 'src/img/contenido/default_product.jpg';
            
            return `
                <div class="cart-item d-flex align-items-center p-3 border-bottom border-accent" data-product-id="${item.id}">
                    <div class="flex-shrink-0">
                        <img src="${itemImage}" class="cart-item-img rounded" alt="${item.name}" 
                             style="width: 80px; height: 80px; object-fit: cover;"
                             onerror="this.src='src/img/contenido/default_product.jpg'">
                    </div>
                    <div class="flex-grow-1 ms-3">
                        <div class="d-flex justify-content-between align-items-start">
                            <div>
                                <h6 class="text-gold mb-1">${item.name || 'Producto sin nombre'}</h6>
                                <p class="text-white-70 small mb-2">Precio unitario: S/ ${price.toFixed(2)}</p>
                            </div>
                            <button class="btn btn-outline-danger btn-sm remove-item" data-product-id="${item.id}">
                                <i class="bi bi-trash"></i>
                            </button>
                        </div>
                        <div class="d-flex justify-content-between align-items-center">
                            <div class="quantity-controls d-flex align-items-center">
                                <button class="btn btn-outline-light btn-sm decrease-qty" data-product-id="${item.id}">
                                    <i class="bi bi-dash"></i>
                                </button>
                                <span class="quantity-display mx-3 text-white">${quantity}</span>
                                <button class="btn btn-outline-light btn-sm increase-qty" data-product-id="${item.id}">
                                    <i class="bi bi-plus"></i>
                                </button>
                            </div>
                            <div class="text-gold fw-bold">
                                S/ ${subtotal.toFixed(2)}
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
        
        this.setupCartItemEventListeners();
    }
    
    setupCartItemEventListeners() {
        document.querySelectorAll('.increase-qty').forEach(button => {
            button.addEventListener('click', (e) => {
                const productId = parseInt(e.target.closest('.increase-qty').getAttribute('data-product-id'));
                this.updateQuantity(productId, 1);
            });
        });
        
        document.querySelectorAll('.decrease-qty').forEach(button => {
            button.addEventListener('click', (e) => {
                const productId = parseInt(e.target.closest('.decrease-qty').getAttribute('data-product-id'));
                this.updateQuantity(productId, -1);
            });
        });
        
        document.querySelectorAll('.remove-item').forEach(button => {
            button.addEventListener('click', (e) => {
                const productId = parseInt(e.target.closest('.remove-item').getAttribute('data-product-id'));
                this.removeItem(productId);
            });
        });
    }
    
    updateQuantity(productId, change) {
        const item = this.cart.find(item => item.id === productId);
        if (!item) return;
        
        const newQuantity = this.ensureNumber(item.quantity) + change;
        
        if (newQuantity <= 0) {
            this.removeItem(productId);
            return;
        }
        
        item.quantity = newQuantity;
        cartManager.setQuantity(productId, newQuantity);
        
        this.renderCartItems();
        this.updateOrderSummary();
        this.updatePillCount();
        cartManager.showToast(`Cantidad actualizada: ${item.name}`, 'info');
    }
    
    removeItem(productId) {
        const item = this.cart.find(item => item.id === productId);
        if (!item) return;
        
        cartManager.removeFromCart(productId);
        this.cart = this.cart.filter(item => item.id !== productId);
        
        this.renderCartItems();
        this.updateOrderSummary();
        this.updatePillCount();
        
        cartManager.showToast(`${item.name} eliminado del carrito`, 'info');
    }
    
    updatePillCount() {
        const cartPillCount = document.getElementById('cartPillCount');
        if (cartPillCount) {
            cartPillCount.textContent = this.cart.reduce((total, item) => total + item.quantity, 0);
        }
    }
    
    updateOrderSummary() {
        const subtotal = this.calculateSubtotal();
        const discount = this.calculateDiscount();
        const total = subtotal - discount;
        
        console.log('Resumen - Carrito items:', this.cart.length);
        console.log('Resumen - Subtotal:', subtotal);
        
        const orderSubtotal = document.getElementById('orderSubtotal');
        const orderDiscount = document.getElementById('orderDiscount');
        const orderTotal = document.getElementById('orderTotal');
        const checkoutBtn = document.getElementById('checkoutBtn');
        
        if (orderSubtotal) orderSubtotal.textContent = `S/ ${subtotal.toFixed(2)}`;
        if (orderDiscount) orderDiscount.textContent = `-S/ ${discount.toFixed(2)}`;
        if (orderTotal) orderTotal.textContent = `S/ ${total.toFixed(2)}`;
        
        if (checkoutBtn) {
            // HABILITAR SI HAY ITEMS EN EL CARRITO
            const hasItems = this.cart.length > 0;
            const hasValidTotal = total > 0;
            
            console.log('Habilitando botón?', { hasItems, hasValidTotal });
            
            checkoutBtn.disabled = !(hasItems && hasValidTotal);
            
            // Cambiar estilo visualmente
            if (checkoutBtn.disabled) {
                checkoutBtn.classList.add('disabled');
            } else {
                checkoutBtn.classList.remove('disabled');
            }
        }
    }
    
    calculateSubtotal() {
        return this.cart.reduce((total, item) => {
            const price = this.ensureNumber(item.price);
            const quantity = this.ensureNumber(item.quantity);
            return total + (price * quantity);
        }, 0);
    }
    
    calculateDiscount() {
        return this.appliedDiscount;
    }
    
    ensureNumber(value) {
        const num = parseFloat(value);
        return isNaN(num) ? 0 : num;
    }
    
    applyPromoCode() {
        const promoCodeInput = document.getElementById('promoCode');
        const promoCode = promoCodeInput.value.trim().toUpperCase();
        
        if (!promoCode) {
            cartManager.showToast('Por favor ingresa un código promocional', 'warning');
            return;
        }
        
        const validPromoCodes = {
            'KIZZEZ10': 0.1,
            'CAFE15': 0.15,
            'BIENVENIDO': 0.2
        };
        
        if (validPromoCodes[promoCode]) {
            const discountRate = validPromoCodes[promoCode];
            const subtotal = this.calculateSubtotal();
            this.appliedDiscount = subtotal * discountRate;
            
            cartManager.showToast(`¡Código aplicado! ${discountRate * 100}% de descuento`, 'success');
            promoCodeInput.disabled = true;
            this.updateOrderSummary();
        } else {
            cartManager.showToast('Código promocional inválido', 'danger');
        }
    }
    
    async proceedToCheckout() {
        if (this.cart.length === 0) {
            cartManager.showToast('El carrito está vacío', 'warning');
            return;
        }
        
        if (!userManager.isAuthenticated()) {
            cartManager.showToast('Debes iniciar sesión para realizar un pedido', 'warning');
            window.location.href = 'login.html';
            return;
        }
        
        try {
            const user = userManager.getUser();
            if (!user) {
                cartManager.showToast('Error de usuario', 'warning');
                return;
            }
            
            const token = localStorage.getItem('authToken');
            if (!token) {
                window.location.href = 'login.html';
                return;
            }
            
            const orderData = this.prepareOrderData(user);
            
            console.log('📦 Preparando pedido para checkout:', orderData);
            
            // Guardar datos del pedido en localStorage para procesar en pago.html
            localStorage.setItem('pendingOrder', JSON.stringify(orderData));
            
            // Limpiar carrito temporalmente (se limpiará permanentemente después del pago exitoso)
            localStorage.setItem('cartBackup', JSON.stringify(this.cart));
            
            // Redirigir a la página de pago
            window.location.href = 'pago.html';
            
        } catch (error) {
            console.error('Error al preparar el pedido:', error);
            
            let errorMessage = 'Hubo un problema al preparar el pedido. Intenta nuevamente.';
            if (error.message && error.message.includes('401')) {
                errorMessage = 'Sesión expirada. Por favor, inicia sesión nuevamente.';
                userManager.logout();
            } else if (error.message) {
                errorMessage = error.message;
            }
            
            cartManager.showToast(errorMessage, 'danger');
        }
    }
    
    prepareOrderData(user) {
        const orderItems = this.cart.map(item => ({
            productId: item.id,
            productName: item.name,
            unitPrice: this.ensureNumber(item.price),
            quantity: this.ensureNumber(item.quantity),
            subtotal: this.ensureNumber(item.price) * this.ensureNumber(item.quantity)
        }));
        
        const subtotal = this.calculateSubtotal();
        const discount = this.calculateDiscount();
        const totalAmount = subtotal - discount;
        const taxAmount = totalAmount * 0.18;
        
        return {
            customerName: user.firstName && user.lastName ? 
                `${user.firstName} ${user.lastName}` : user.username,
            customerEmail: user.email,
            customerDni: user.dni || '00000000',
            customerPhone: user.phone || '',
            paymentMethod: 'TARJETA', 
            orderItems: orderItems,
            subtotalAmount: subtotal,
            totalAmount: totalAmount,
            discountAmount: discount,
            taxAmount: taxAmount,
            status: 'PENDING', 
            userId: user.id,
            notes: 'Pedido online desde la web Kizzez'
        };
    }
        
    async generateInvoice(orderId) {
        try {
            // Esperar un poco más para asegurar que el pedido esté procesado
            await new Promise(resolve => setTimeout(resolve, 2000));
            
            console.log('Generando boleta para pedido:', orderId);
            
            // MEJORA: Usar ApiClient para obtener la boleta
            const response = await ApiClient.get(API_CONFIG.BOLETAS.DOWNLOAD(orderId));
            
            if (response instanceof Blob) {
                // Es un archivo PDF
                const pdfUrl = URL.createObjectURL(response);
                this.openPDF(pdfUrl, orderId);
            } else {
                // Es una respuesta JSON con error
                throw new Error(response.message || 'Error generando boleta');
            }
            
        } catch (error) {
            console.error('Error generando boleta después de compra:', error);
            // No mostrar error al usuario para no interrumpir la experiencia
            console.log('La boleta se podrá generar más tarde desde "Mis Pedidos"');
        }
    }

    // --- GESTIÓN DE PEDIDOS ---
    async loadOrders() {
        try {
            const user = userManager.getUser();
            if (!user || !user.id) {
                this.renderOrders([]);
                return;
            }

            console.log('Cargando pedidos para usuario:', user.id);
            
            // Intentar cargar desde la API primero
            try {
                const orders = await ApiClient.get(API_CONFIG.ORDERS.BY_USER(user.id));
                console.log('Pedidos desde API:', orders);
                this.renderOrders(Array.isArray(orders) ? orders : []);
                
                // Guardar en localStorage para cache
                if (Array.isArray(orders)) {
                    localStorage.setItem(`userOrders_${user.id}`, JSON.stringify(orders));
                }
                
            } catch (apiError) {
                console.warn('Error cargando pedidos desde API, usando cache:', apiError);
                // Fallback a localStorage
                const cachedOrders = JSON.parse(localStorage.getItem(`userOrders_${user.id}`) || '[]');
                this.renderOrders(cachedOrders);
            }
            
        } catch (error) {
            console.error('Error cargando pedidos:', error);
            this.renderOrders([]);
        }
    }

    renderOrders(orders) {
        const ordersList = document.getElementById('ordersList');
        if (!ordersList) return;
        
        if (!orders || orders.length === 0) {
            ordersList.innerHTML = `
                <div class="text-center text-white-50 py-5">
                    <i class="bi bi-bag-x fs-1 d-block mb-3"></i>
                    <h5 class="mb-2">No hay pedidos realizados</h5>
                    <p class="mb-3">Cuando realices pedidos, aparecerán aquí</p>
                    <a href="carta.html" class="btn btn-warning">Hacer mi primer pedido</a>
                </div>
            `;
            return;
        }
        
        // Ordenar pedidos por fecha (más reciente primero)
        const sortedOrders = orders.sort((a, b) => {
            const dateA = new Date(a.orderDate || a.createdAt || a.date);
            const dateB = new Date(b.orderDate || b.createdAt || b.date);
            return dateB - dateA;
        });
        
        ordersList.innerHTML = sortedOrders.map(order => {
            const orderDate = new Date(order.orderDate || order.createdAt || order.date);
            const formattedDate = orderDate.toLocaleDateString('es-ES', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
            
            const statusBadge = this.getStatusBadge(order.status);
            const totalAmount = order.totalAmount || order.amount || 0;
            
            return `
                <div class="order-item border-bottom border-accent pb-3 mb-3">
                    <div class="d-flex justify-content-between align-items-start">
                        <div class="flex-grow-1">
                            <h6 class="text-gold">Pedido #${order.orderNumber || order.id}</h6>
                            <p class="text-white-70 mb-1"><i class="bi bi-calendar me-1"></i>${formattedDate}</p>
                            <p class="text-white-70 mb-1"><i class="bi bi-currency-dollar me-1"></i>Total: S/ ${totalAmount.toFixed(2)}</p>
                            <div class="d-flex align-items-center gap-2">
                                ${statusBadge}
                                ${order.paymentMethod ? `<span class="badge bg-info">${order.paymentMethod}</span>` : ''}
                            </div>
                        </div>
                        <div class="ms-3 d-flex flex-column gap-2">
                            <button class="btn btn-outline-light btn-sm view-order-details" data-order-id="${order.id}">
                                <i class="bi bi-eye me-1"></i>Detalles
                            </button>
                            <button class="btn btn-outline-warning btn-sm view-invoice" data-order-id="${order.id}">
                                <i class="bi bi-file-earmark-pdf me-1"></i>Boleta
                            </button>
                        </div>
                    </div>
                    ${this.renderOrderItems(order)}
                </div>
            `;
        }).join('');
        
        this.setupOrderEventListeners();
    }

    renderOrderItems(order) {
        if (!order.orderItems || !Array.isArray(order.orderItems) || order.orderItems.length === 0) {
            return '<div class="mt-2"><small class="text-white-50">No hay detalles del pedido disponibles</small></div>';
        }
        
        return `
            <div class="order-details mt-2" style="display: none;">
                <h6 class="text-white-70 mb-2">Productos:</h6>
                ${order.orderItems.map(item => `
                    <div class="d-flex justify-content-between align-items-center py-1">
                        <span class="text-white-70 small">${item.quantity}x ${item.productName || 'Producto'}</span>
                        <span class="text-gold small">S/ ${((item.unitPrice || 0) * (item.quantity || 1)).toFixed(2)}</span>
                    </div>
                `).join('')}
            </div>
        `;
    }

    getStatusBadge(status) {
        const statusMap = {
            'PENDIENTE': 'warning',
            'PENDING': 'warning',
            'CONFIRMADO': 'info',
            'PREPARANDO': 'primary',
            'LISTO': 'success',
            'ENTREGADO': 'success',
            'COMPLETED': 'success',
            'CANCELADO': 'danger'
        };
        
        const badgeClass = statusMap[status] || 'secondary';
        const statusText = this.getStatusText(status);
        
        return `<span class="badge bg-${badgeClass}">${statusText}</span>`;
    }

    getStatusText(status) {
        const statusTexts = {
            'PENDIENTE': 'Pendiente',
            'PENDING': 'Pendiente',
            'CONFIRMADO': 'Confirmado',
            'PREPARANDO': 'En preparación',
            'LISTO': 'Listo para recoger',
            'ENTREGADO': 'Entregado',
            'COMPLETED': 'Completado',
            'CANCELADO': 'Cancelado'
        };
        
        return statusTexts[status] || status;
    }

    setupOrderEventListeners() {
        // Botones de detalles
        document.querySelectorAll('.view-order-details').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const orderItem = e.target.closest('.order-item');
                const details = orderItem.querySelector('.order-details');
                if (details) {
                    const isVisible = details.style.display === 'block';
                    details.style.display = isVisible ? 'none' : 'block';
                    e.target.innerHTML = isVisible ? 
                        '<i class="bi bi-eye me-1"></i>Detalles' : 
                        '<i class="bi bi-eye-slash me-1"></i>Ocultar';
                }
            });
        });
        
        // Botones de boleta
        document.querySelectorAll('.view-invoice').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const orderId = e.target.closest('.view-invoice').getAttribute('data-order-id');
                this.viewInvoice(orderId);
            });
        });
    }

    async viewInvoice(orderId) {
        try {
            console.log('Solicitando boleta para pedido:', orderId);
            
            cartManager.showToast('Generando boleta...', 'info');

            // MEJORA: Usar ApiClient con manejo de Blob
            const pdfBlob = await ApiClient.get(API_CONFIG.BOLETAS.DOWNLOAD(orderId));

            // Crear URL para el blob
            const pdfUrl = URL.createObjectURL(pdfBlob);
            
            // Abrir PDF en nueva ventana
            this.openPDF(pdfUrl, orderId);
            
            cartManager.showToast('Boleta generada correctamente', 'success');
            
        } catch (error) {
            console.error('Error obteniendo boleta:', error);
            
            // MEJORA: Mensajes de error más específicos
            let errorMessage = 'Error al generar la boleta';
            if (error.message.includes('401')) {
                errorMessage = 'Sesión expirada. Por favor, inicia sesión nuevamente.';
                userManager.logout();
            } else if (error.message.includes('404')) {
                errorMessage = 'Boleta no disponible para este pedido.';
            } else {
                errorMessage = 'Error al generar la boleta: ' + error.message;
            }
            
            cartManager.showToast(errorMessage, 'danger');
        }
    }

    openPDF(pdfUrl, orderId) {
        // Crear ventana emergente
        const windowFeatures = 'width=800,height=600,scrollbars=yes,resizable=yes';
        const pdfWindow = window.open('', '_blank', windowFeatures);
        
        if (!pdfWindow) {
            cartManager.showToast('Permite ventanas emergentes para ver la boleta', 'warning');
            // Fallback: descarga directa
            const a = document.createElement('a');
            a.href = pdfUrl;
            a.download = `boleta_${orderId}.pdf`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            return;
        }
        
        // Contenido de la ventana
        pdfWindow.document.write(`
            <!DOCTYPE html>
            <html>
                <head>
                    <title>Boleta Pedido #${orderId} - Kizzez Café</title>
                    <style>
                        body { 
                            margin: 0; 
                            font-family: Arial, sans-serif;
                            background: #f5f5f5;
                        }
                        .toolbar {
                            background: #2c3e50;
                            color: white;
                            padding: 10px;
                            display: flex;
                            justify-content: space-between;
                            align-items: center;
                        }
                        .toolbar button {
                            background: #e74c3c;
                            color: white;
                            border: none;
                            padding: 8px 16px;
                            border-radius: 4px;
                            cursor: pointer;
                            margin: 0 5px;
                        }
                        .toolbar button:hover {
                            background: #c0392b;
                        }
                        embed { 
                            width: 100%; 
                            height: calc(100vh - 60px); 
                        }
                    </style>
                </head>
                <body>
                    <div class="toolbar">
                        <h3 style="margin: 0;">Boleta Pedido #${orderId}</h3>
                        <div>
                            <button onclick="window.print()">🖨️ Imprimir</button>
                            <button onclick="window.close()">❌ Cerrar</button>
                        </div>
                    </div>
                    <embed src="${pdfUrl}" type="application/pdf">
                </body>
            </html>
        `);
        pdfWindow.document.close();
    }
}

// MEJORA: Verificar que todas las dependencias estén cargadas
function checkDependencies() {
    const dependencies = {
        'cartManager': typeof cartManager,
        'userManager': typeof userManager,
        'API_CONFIG': typeof API_CONFIG,
        'ApiClient': typeof ApiClient
    };
    
    console.log('Dependencias cargadas:', dependencies);
    
    for (const [name, type] of Object.entries(dependencies)) {
        if (type === 'undefined') {
            console.error(`Falta dependencia: ${name}`);
            return false;
        }
    }
    return true;
}

document.addEventListener('DOMContentLoaded', function() {
    if (checkDependencies()) {
        window.carritoPage = new CarritoPage();
    } else {
        console.error('Faltan dependencias necesarias para el carrito');
        cartManager.showToast('Error al cargar el carrito. Recarga la página.', 'danger');
        // Recargar después de 2 segundos si faltan dependencias
        setTimeout(() => {
            location.reload();
        }, 2000);
    }
});