// cartManager.js - VERSIÓN CORREGIDA PARA IMÁGENES
class CartManager {
    constructor() {
        this.storageKey = 'cart';
        this.init();
    }
    
    init() {
        this.setupModalEvents();
        this.updateCartUI();
        this.setupGlobalListeners();
    }
    
    setupGlobalListeners() {
        window.addEventListener('storage', (e) => {
            if (e.key === this.storageKey) {
                this.updateCartUI();
                this.updateCartModal();
            }
        });
        
        window.addEventListener('cartUpdated', () => {
            this.updateCartUI();
            this.updateCartModal();
        });
    }
    
    setupModalEvents() {
        document.addEventListener('DOMContentLoaded', () => {
            const cartModal = document.getElementById('cartModal');
            if (cartModal) {
                cartModal.addEventListener('show.bs.modal', () => {
                    this.updateCartModal();
                });
            }
        });
    }
    
    getCart() {
        try {
            const cart = JSON.parse(localStorage.getItem(this.storageKey) || '[]');
            return cart.map(item => ({
                ...item,
                id: parseInt(item.id),
                price: parseFloat(item.price),
                quantity: parseInt(item.quantity)
            }));
        } catch (error) {
            console.error('Error al cargar carrito:', error);
            return [];
        }
    }
    
    saveCart(cart) {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(cart));
            window.dispatchEvent(new Event('cartUpdated'));
        } catch (error) {
            console.error('Error al guardar carrito:', error);
        }
    }
    
    addToCart(productId, productName, productPrice = 0, productImage = '', quantity = 1) {
        let cart = this.getCart();
        
        productId = parseInt(productId);
        productPrice = parseFloat(productPrice);
        quantity = parseInt(quantity);
        
        const existingItem = cart.find(item => item.id === productId);
        
        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            const productInfo = {
                id: productId,
                name: productName,
                price: productPrice,
                quantity: quantity,
                image: productImage // Se guarda lo que viene de scriptInicio o scriptCarta
            };
            cart.push(productInfo);
        }
        
        this.saveCart(cart);
        this.updateCartUI();
        this.showToast(`${quantity} ${productName} agregado al carrito`, 'success');
        
        return cart;
    }
    
    removeFromCart(productId) {
        let cart = this.getCart();
        productId = parseInt(productId);
        cart = cart.filter(item => item.id !== productId);
        this.saveCart(cart);
        this.updateCartUI();
        this.updateCartModal();
        this.showToast('Producto eliminado del carrito', 'info');
        
        return cart;
    }
    
    updateQuantity(productId, change) {
        let cart = this.getCart();
        productId = parseInt(productId);
        const item = cart.find(item => item.id === productId);
        
        if (item) {
            item.quantity += change;
            
            if (item.quantity <= 0) {
                return this.removeFromCart(productId);
            }
            
            this.saveCart(cart);
            this.updateCartUI();
            this.updateCartModal();
        }
        
        return cart;
    }
    
    setQuantity(productId, quantity) {
        let cart = this.getCart();
        productId = parseInt(productId);
        quantity = parseInt(quantity);
        
        const item = cart.find(item => item.id === productId);
        
        if (item) {
            if (quantity <= 0) {
                return this.removeFromCart(productId);
            }
            
            item.quantity = quantity;
            this.saveCart(cart);
            this.updateCartUI();
            this.updateCartModal();
        }
        
        return cart;
    }
    
    updateCartUI() {
        const cart = this.getCart();
        const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
        
        const cartCountElements = document.querySelectorAll('#cartCount, .cart-count');
        cartCountElements.forEach(element => {
            element.textContent = totalItems;
            element.style.display = totalItems > 0 ? 'inline' : 'none';
        });
        
        this.updateCartDropdown();
    }
    
    updateCartDropdown() {
        const cartDropdownContent = document.getElementById('cartDropdownContent');
        const cartItemsCount = document.getElementById('cartItemsCount');
        const cartSubtotal = document.getElementById('cartSubtotal');
        
        if (!cartDropdownContent) return;
        
        const cart = this.getCart();
        const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
        const subtotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
        
        if (cartItemsCount) {
            cartItemsCount.textContent = `${totalItems} items`;
        }
        
        if (cartSubtotal) {
            cartSubtotal.textContent = `S/ ${subtotal.toFixed(2)}`;
        }
        
        if (cart.length === 0) {
            cartDropdownContent.innerHTML = `
                <div class="text-center text-white-50 py-3">
                    <i class="bi bi-cart-x d-block mb-2"></i>
                    <small>Carrito vacío</small>
                </div>
            `;
        } else {
            const displayItems = cart.slice(0, 3);
            cartDropdownContent.innerHTML = displayItems.map(item => {
                const imgSrc = item.image && item.image !== 'null' ? item.image : 'src/img/contenido/default_product.jpg';
                return `
                <div class="dropdown-cart-item d-flex align-items-center mb-2">
                    <img src="${imgSrc}" class="dropdown-cart-img rounded me-2" alt="${item.name}" 
                          style="width: 40px; height: 40px; object-fit: cover;"
                          onerror="this.src='src/img/contenido/default_product.jpg'">
                    <div class="flex-grow-1">
                        <div class="small text-white">${item.name}</div>
                        <div class="small text-gold">${item.quantity} x S/ ${item.price.toFixed(2)}</div>
                    </div>
                </div>
            `}).join('');
            
            if (cart.length > 3) {
                cartDropdownContent.innerHTML += `
                    <div class="text-center text-white-50 small mt-2">
                        +${cart.length - 3} más...
                    </div>
                `;
            }
        }
    }
    
    updateCartModal() {
        const cart = this.getCart();
        const cartModalContent = document.getElementById('cartModalContent');
        const cartModalSubtotal = document.getElementById('cartModalSubtotal');
        
        if (!cartModalContent) return;
        
        const subtotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
        
        if (cartModalSubtotal) {
            cartModalSubtotal.textContent = `S/ ${subtotal.toFixed(2)}`;
        }
        
        if (cart.length === 0) {
            cartModalContent.innerHTML = `
                <div class="text-center text-white-50 py-4">
                    <i class="bi bi-cart-x fs-1 d-block mb-2"></i>
                    <p class="mb-0">Tu carrito está vacío</p>
                </div>
            `;
        } else {
            cartModalContent.innerHTML = cart.map(item => {
                // CORRECCIÓN: Asegurar imagen válida o default
                const imgSrc = item.image && item.image !== 'null' && item.image !== 'undefined' ? item.image : 'src/img/contenido/default_product.jpg';
                
                return `
                <div class="cart-modal-item d-flex align-items-center p-3 border-bottom border-accent">
                    <img src="${imgSrc}" class="cart-modal-item-img rounded me-3" alt="${item.name}" 
                         style="width: 60px; height: 60px; object-fit: cover;"
                         onerror="this.src='src/img/contenido/default_product.jpg'">
                    
                    <div class="cart-modal-item-info flex-grow-1">
                        <div class="cart-modal-item-name text-white fw-semibold">${item.name}</div>
                        <div class="cart-modal-item-details d-flex justify-content-between align-items-center mt-2">
                            <span class="cart-modal-item-price text-gold fw-bold">S/ ${(item.price * item.quantity).toFixed(2)}</span>
                            <div class="cart-modal-item-quantity d-flex align-items-center">
                                <button class="btn btn-sm btn-outline-light me-2" onclick="cartManager.updateQuantity(${item.id}, -1)">-</button>
                                <span class="text-white mx-2">${item.quantity}</span>
                                <button class="btn btn-sm btn-outline-light ms-2" onclick="cartManager.updateQuantity(${item.id}, 1)">+</button>
                            </div>
                        </div>
                    </div>
                    <button class="cart-modal-remove btn btn-outline-danger btn-sm ms-3" onclick="cartManager.removeFromCart(${item.id})" title="Eliminar">
                        <i class="bi bi-trash"></i>
                    </button>
                </div>
            `}).join('');
        }
    }
    
    clearCart() {
        localStorage.removeItem(this.storageKey);
        this.updateCartUI();
        this.updateCartModal();
        this.showToast('Carrito vaciado', 'info');
    }
    
    getCartSummary() {
        const cart = this.getCart();
        const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
        const subtotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
        
        return {
            items: cart,
            totalItems,
            subtotal,
            itemCount: cart.length
        };
    }
    
    showToast(message, type = 'success') {
        if (typeof bootstrap !== 'undefined') {
            this.showBootstrapToast(message, type);
        } else {
            this.showSimpleToast(message, type);
        }
    }
    
    showBootstrapToast(message, type) {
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
        toast.className = `toast align-items-center text-white bg-${type === 'success' ? 'success' : type === 'danger' ? 'danger' : 'info'} border-0`;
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
    
    showSimpleToast(message, type) {
        console.log(`Toast (${type}): ${message}`);
    }
}

const cartManager = new CartManager();

window.addEventListener('cartUpdated', () => {
    cartManager.updateCartUI();
    cartManager.updateCartModal();
});

function addToCart(productId, productName, productPrice = 0, productImage = '', quantity = 1) {
    return cartManager.addToCart(productId, productName, productPrice, productImage, quantity);
}

function removeFromCart(productId) {
    return cartManager.removeFromCart(productId);
}

function updateCartUI() {
    cartManager.updateCartUI();
}

function getCart() {
    return cartManager.getCart();
}

