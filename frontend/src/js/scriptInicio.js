// Index Page JavaScript - Versión Corregida para Imágenes
class IndexPage {
    constructor() {
        this.init();
    }
    
    init() {
        this.loadFeaturedProducts();
        this.updateStats();
        this.setupEventListeners();
        this.checkAuthentication();
        this.setupModalHandlers();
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
    
    async loadFeaturedProducts() {
        try {
            const products = await ApiClient.get(API_CONFIG.PRODUCTS.AVAILABLE);
            const featuredProducts = products.slice(0, 6); // Show first 6 products
            this.renderFeaturedProducts(featuredProducts);
        } catch (error) {
            console.error('Error loading featured products:', error);
            this.showFeaturedProductsError();
        }
    }

    // NUEVA FUNCIÓN: Obtener imagen por defecto si no existe en DB
    getDefaultImage(product) {
        const defaultImages = {
            'Cafés': 'src/img/contenido/default_coffee.jpg',
            'Tés e Infusiones': 'src/img/contenido/default_tea.jpg',
            'Pastelería': 'src/img/contenido/default_pastry.jpg',
            'Sandwiches': 'src/img/contenido/default_sandwich.jpg',
            'Especiales': 'src/img/contenido/default_special.jpg'
        };
        
        let category = product.categoryName || 'Especiales';
        return defaultImages[category] || 'src/img/contenido/default_product.jpg';
    }
    
    renderFeaturedProducts(products) {
        const container = document.getElementById('featuredProducts');
        if (!container) return;
        
        container.innerHTML = products.map(product => {
            // LÓGICA DE IMAGEN: Si no hay URL, usar default
            const finalImage = product.imageUrl || this.getDefaultImage(product);

            return `
            <div class="col-md-6 col-lg-4 mb-4">
                <div class="card h-100 text-center product-card">
                    ${product.stockQuantity < 10 ? `
                        <div class="position-absolute top-0 start-0 m-3">
                            <span class="badge ${product.stockQuantity === 0 ? 'bg-danger' : 'bg-warning text-dark'}">
                                ${product.stockQuantity === 0 ? 'Sin Stock' : 'Poco Stock'}
                            </span>
                        </div>
                    ` : ''}
                    
                    <div class="card-img-top p-4">
                        <img src="${finalImage}" class="mx-auto rounded-circle bg-white p-2" 
                             alt="${product.name}" 
                             style="width:140px; height:140px; object-fit:cover;" 
                             loading="lazy"
                             onerror="this.src='src/img/contenido/default_product.jpg'">
                    </div>

                    <div class="hover-overlay">
                        <a href="#" class="btn btn-light quick-view-btn" title="Ver producto" aria-label="Ver producto"
                            data-bs-toggle="modal" data-bs-target="#productQuickViewModal" 
                            data-product-id="${product.id}"
                            data-product-name="${product.name}"
                            data-product-description="${product.description || 'Delicioso producto artesanal'}"
                            data-product-size="${product.size || 'Regular'}"
                            data-product-price="${product.price}"
                            data-product-image="${finalImage}"
                            data-product-stock="${product.stockQuantity}">
                            <i class="bi bi-eye"></i>
                        </a>
                        <a href="#" class="btn btn-warning add-to-cart-btn" title="Agregar al carrito"
                            aria-label="Agregar al carrito" 
                            data-product-id="${product.id}"
                            data-product-name="${product.name}" 
                            data-product-price="${product.price}"
                            data-product-image="${finalImage}"
                            ${product.stockQuantity === 0 ? 'disabled' : ''}>
                            <i class="bi bi-plus"></i>
                        </a>
                    </div>

                    <div class="card-body">
                        <h5 class="card-title fs-4 text-gold">${product.name}</h5>
                        <p class="card-text text-white-70">${product.description || 'Delicioso producto artesanal'}</p>
                        <p class="card-text text-white-70">${product.size || 'Regular'}</p>
                        <div class="d-flex justify-content-center align-items-center gap-3 mt-4">
                            <span class="h4 mb-0 text-gold">S/ ${product.price}</span>
                        </div>
                    </div>
                </div>
            </div>
        `}).join('');
        
        this.setupProductEventListeners();
    }
    
    setupProductEventListeners() {
        // Quick view buttons
        document.querySelectorAll('.quick-view-btn').forEach(button => {
            button.addEventListener('click', function(e) {
                e.preventDefault();
                // El modal se maneja con Bootstrap data attributes
            });
        });
        
        // Add to cart buttons
        document.querySelectorAll('.add-to-cart-btn').forEach(button => {
            button.addEventListener('click', function(e) {
                e.preventDefault();
                if (!this.disabled) {
                    const productId = this.getAttribute('data-product-id');
                    const productName = this.getAttribute('data-product-name');
                    const productPrice = this.getAttribute('data-product-price');
                    const productImage = this.getAttribute('data-product-image');
                    
                    console.log('Agregando producto desde inicio:', {
                        productId,
                        productName,
                        productPrice,
                        productImage
                    });
                    
                    // Usar el cartManager global para agregar al carrito
                    cartManager.addToCart(productId, productName, productPrice, productImage);
                }
            });
        });
    }
    
    setupModalHandlers() {
        const modal = document.getElementById('productQuickViewModal');
        if (modal) {
            modal.addEventListener('show.bs.modal', event => {
                const button = event.relatedTarget;
                
                const productId = button.getAttribute('data-product-id');
                const productName = button.getAttribute('data-product-name');
                const productDescription = button.getAttribute('data-product-description');
                const productSize = button.getAttribute('data-product-size');
                const productPrice = button.getAttribute('data-product-price');
                // Asegurar imagen por defecto en modal
                const rawImage = button.getAttribute('data-product-image');
                const productImage = rawImage && rawImage !== "undefined" ? rawImage : 'src/img/contenido/default_product.jpg';
                const productStock = parseInt(button.getAttribute('data-product-stock'));
                
                // Update modal content
                document.getElementById('modal-product-name').textContent = productName;
                document.getElementById('modal-product-description').textContent = productDescription;
                document.getElementById('modal-product-size').textContent = productSize;
                document.getElementById('modal-product-price').textContent = `S/ ${parseFloat(productPrice).toFixed(2)}`;
                
                const modalImage = document.getElementById('modal-product-image');
                modalImage.src = productImage;
                modalImage.alt = productName;
                modalImage.style.display = 'block';

                // Setup add to cart button in modal (Clonar para limpiar eventos previos)
                const modalAddBtn = document.getElementById('modal-add-to-cart-btn');
                const newBtn = modalAddBtn.cloneNode(true);
                modalAddBtn.parentNode.replaceChild(newBtn, modalAddBtn);

                newBtn.onclick = () => {
                    const quantity = parseInt(document.getElementById('modal-product-quantity').value);
                    cartManager.addToCart(productId, productName, productPrice, productImage, quantity);
                    const modalInstance = bootstrap.Modal.getInstance(modal);
                    modalInstance.hide();
                };
                
                // Quantity controls
                document.getElementById('decrease-quantity').onclick = () => {
                    const quantityInput = document.getElementById('modal-product-quantity');
                    let currentVal = parseInt(quantityInput.value);
                    if (currentVal > 1) {
                        quantityInput.value = currentVal - 1;
                    }
                };
                
                document.getElementById('increase-quantity').onclick = () => {
                    const quantityInput = document.getElementById('modal-product-quantity');
                    let currentVal = parseInt(quantityInput.value);
                    if (currentVal < productStock) {
                        quantityInput.value = currentVal + 1;
                    } else {
                        cartManager.showToast('No hay suficiente stock disponible', 'warning');
                    }
                };
                
                document.getElementById('modal-product-quantity').value = 1;
            });
        }
    }
    
    showFeaturedProductsError() {
        const container = document.getElementById('featuredProducts');
        if (container) {
            container.innerHTML = `
                <div class="col-12 text-center">
                    <div class="alert alert-warning">
                        <i class="bi bi-exclamation-triangle me-2"></i>
                        No se pudieron cargar los productos destacados.
                    </div>
                </div>
            `;
        }
    }
    
    async updateStats() {
        try {
            const stats = {
                totalProducts: 24,
                happyCustomers: 1250,
                yearsExperience: 5
            };
            this.animateNumber('totalProducts', stats.totalProducts);
            this.animateNumber('happyCustomers', stats.happyCustomers, 50);
        } catch (error) {
            console.error('Error updating stats:', error);
        }
    }
    
    animateNumber(elementId, targetValue, increment = 1) {
        const element = document.getElementById(elementId);
        if (!element) return;
        
        let currentValue = 0;
        const timer = setInterval(() => {
            currentValue += increment;
            element.textContent = currentValue;
            
            if (currentValue >= targetValue) {
                element.textContent = targetValue;
                clearInterval(timer);
            }
        }, 50);
    }
    
    setupEventListeners() {
        cartManager.updateCartUI();
        
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });
        
        window.addEventListener('scroll', () => {
            const navbar = document.querySelector('.navbar');
            if (window.scrollY > 100) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        });
        
        this.setupFloatingButtons();
    }
    
    setupFloatingButtons() {
        const whatsappBtn = document.querySelector('.btn-whatsapp');
        if (whatsappBtn) {
            whatsappBtn.addEventListener('click', function(e) {
                e.preventDefault();
                const phoneNumber = '51954651321';
                const message = 'Hola, me interesa conocer más sobre los productos de Kizzez Café';
                const url = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
                window.open(url, '_blank');
            });
        }
    }
}

// Funciones globales
function addToCart(productId, productName, productPrice = 0, productImage = '') {
    return cartManager.addToCart(productId, productName, productPrice, productImage);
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

function logout() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    localStorage.removeItem('cart');
    window.location.href = 'index.html';
}

function showToast(message, type = 'success') {
    cartManager.showToast(message, type);
}

document.addEventListener('DOMContentLoaded', function() {
    window.indexPage = new IndexPage();
    document.getElementById('year').textContent = new Date().getFullYear();
    
    window.addEventListener('pageshow', function (event) {
        const referrer = document.referrer;
        if (referrer && (referrer.includes('admin.html') || referrer.includes('cajero.html') || referrer.includes('contador.html'))) {
            if (event.persisted) {
                window.location.reload();
            }
        }
    });
});

window.addEventListener('error', function(e) {
    console.error('Error global:', e.error);
});

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { IndexPage };
}