class CartaPage {
    constructor() {
        this.products = [];
        this.categories = [];
        this.filteredProducts = [];
        this.currentCategory = 'all';
        this.init();
    }
    
    init() {
        this.checkAuthentication();
        this.loadData();
        this.setupEventListeners();
        this.setupModalHandlers();
    }
    
    async loadData() {
        try {
            await Promise.all([
                this.loadCategories(),
                this.loadProducts()
            ]);
        } catch (error) {
            console.error('Error loading data:', error);
            this.showToast('Error al cargar los datos', 'danger');
        }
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
    
    async loadCategories() {
        try {
            this.categories = await ApiClient.get(API_CONFIG.CATEGORIES.ACTIVE);
            console.log('Categorías cargadas:', this.categories);
        } catch (error) {
            console.error('Error loading categories:', error);
            // Si falla, usar categorías por defecto
            this.categories = [
                { id: 1, name: 'Cafés' },
                { id: 2, name: 'Tés e Infusiones' },
                { id: 3, name: 'Pastelería' },
                { id: 4, name: 'Sandwiches' },
                { id: 5, name: 'Especiales' }
            ];
        }
    }
    
    async loadProducts() {
        try {
            this.products = await ApiClient.get(API_CONFIG.PRODUCTS.AVAILABLE);
            this.filteredProducts = [...this.products];
            console.log('Productos cargados:', this.products);
            
            // Renderizar después de cargar productos
            this.renderCategoryTabs();
            this.updateCartCount();
        } catch (error) {
            console.error('Error loading products:', error);
            this.showProductsError();
        }
    }
    
    renderCategoryTabs() {
        const tabsContainer = document.getElementById('categoryTabs');
        if (!tabsContainer) return;
        
        // Agregar tab "Todos" y luego las categorías
        let tabsHTML = `
            <li class="nav-item" role="presentation">
                <button class="nav-link active" id="all-tab" data-bs-toggle="tab" data-bs-target="#all" type="button" role="tab" aria-controls="all" aria-selected="true">Todos</button>
            </li>
        `;
        
        tabsHTML += this.categories.map((category, index) => `
            <li class="nav-item" role="presentation">
                <button class="nav-link" id="cat-${category.id}-tab" data-bs-toggle="tab" data-bs-target="#cat-${category.id}" type="button" role="tab" aria-controls="cat-${category.id}" aria-selected="false">
                    ${category.name}
                </button>
            </li>
        `).join('');
        
        tabsContainer.innerHTML = tabsHTML;
        
        // Renderizar el contenido de las pestañas
        this.renderCategoryContent();
    }
    
    renderCategoryContent() {
        const contentContainer = document.getElementById('categoryTabsContent');
        if (!contentContainer) return;
        
        // Tab "Todos"
        let contentHTML = `
            <div class="tab-pane fade show active" id="all" role="tabpanel" aria-labelledby="all-tab">
                <div class="d-flex justify-content-between align-items-center mb-3">
                    <h3 class="section-title mb-0">Todos los Productos</h3>
                    <div class="product-count">Mostrando ${this.products.length} productos</div>
                </div>
                <div class="row g-4" id="products-container-all">
                    ${this.renderProducts(this.products)}
                </div>
            </div>
        `;
        
        // Tabs por categoría
        contentHTML += this.categories.map(category => {
            const categoryProducts = this.products.filter(product => 
                product.categoryId === category.id || product.categoryName === category.name
            );
            
            return `
                <div class="tab-pane fade" id="cat-${category.id}" role="tabpanel" aria-labelledby="cat-${category.id}-tab">
                    <div class="d-flex justify-content-between align-items-center mb-3">
                        <h3 class="section-title mb-0">${category.name}</h3>
                        <div class="product-count">Mostrando ${categoryProducts.length} productos</div>
                    </div>
                    <div class="row g-4" id="products-container-${category.id}">
                        ${this.renderProducts(categoryProducts)}
                    </div>
                </div>
            `;
        }).join('');
        
        contentContainer.innerHTML = contentHTML;
        
        // ELIMINADO: Re-setup event listeners para los nuevos productos
        // this.setupProductEventListeners(); // ← ESTA LINEA CAUSA LA DUPLICACIÓN
    }
    
    renderProducts(products) {
        if (!products || products.length === 0) {
            return `
                <div class="col-12">
                    <div class="empty-category text-center">
                        <i class="bi bi-cup display-1 text-gold"></i>
                        <h4 class="text-gold mt-3">No hay productos disponibles</h4>
                        <p class="text-white-70">Próximamente tendremos nuevas delicias para ti</p>
                    </div>
                </div>
            `;
        }
        
        return products.map(product => this.createProductCard(product)).join('');
    }
    
    createProductCard(product) {
        const stockStatus = this.getStockStatus(product.stockQuantity);
        const rating = this.generateRating(4.5);
        
        // Obtener imagen consistente - CORRECCIÓN PRINCIPAL
        const productImage = product.imageUrl || product.image || this.getDefaultImage(product);
        
        return `
            <div class="col-md-6 col-lg-4 product-card-container" 
                 data-id="${product.id}"
                 data-name="${product.name.toLowerCase()}" 
                 data-category="${product.categoryName ? product.categoryName.toLowerCase() : ''}" 
                 data-price="${product.price}" 
                 data-rating="4.5">
                <div class="card product-card h-100 bg-dark text-white">
                    <div class="position-relative">
                        ${productImage ? 
                            `<img src="${productImage}" class="card-img-top" alt="${product.name}" 
                                  style="height: 200px; object-fit: cover;" 
                                  onerror="this.src='src/img/contenido/default_product.jpg'">` : 
                            `<div class="card-img-top bg-secondary d-flex align-items-center justify-content-center" 
                                  style="height: 200px;">
                                <i class="bi bi-cup-hot fs-1 text-gold"></i>
                             </div>`
                        }
                        ${product.categoryName ? `<span class="category-badge position-absolute top-0 start-0 m-3">${product.categoryName}</span>` : ''}
                        <span class="badge ${stockStatus.class} position-absolute top-0 end-0 m-3">${stockStatus.text}</span>
                    </div>
                    
                    <div class="card-body d-flex flex-column">
                        <h5 class="card-title text-gold">${product.name}</h5>
                        <p class="card-text text-white-70 small flex-grow-1">${product.description || 'Delicioso producto artesanal'}</p>
                        
                        <div class="rating mb-2">
                            ${rating}
                            <span class="ms-1 text-white-70">(48)</span>
                        </div>
                        
                        <div class="product-features">
                            <span class="feature-badge">${product.size || 'Regular'}</span>
                            ${product.isHot ? '<span class="feature-badge">Caliente</span>' : ''}
                            ${product.hasMilk ? '<span class="feature-badge">Con Leche</span>' : ''}
                        </div>
                        
                        <div class="mt-auto pt-3">
                            <div class="d-flex justify-content-between align-items-center">
                                <span class="price-tag">S/ ${product.price}</span>
                                <div class="d-flex align-items-center">
                                    <div class="quantity-control me-2">
                                        <button class="quantity-btn">-</button>
                                        <input type="text" class="quantity-input" value="1" readonly>
                                        <button class="quantity-btn">+</button>
                                    </div>
                                    <button class="btn btn-warning btn-sm cart-btn" 
                                            ${product.stockQuantity <= 0 ? 'disabled' : ''}
                                            data-product-id="${product.id}"
                                            data-product-name="${product.name}"
                                            data-product-price="${product.price}"
                                            data-product-image="${productImage}">
                                        <i class="bi bi-cart-plus"></i> Añadir
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }
    
    // NUEVA FUNCIÓN: Obtener imagen por defecto según categoría
    getDefaultImage(product) {
        const defaultImages = {
            'Cafés': 'src/img/contenido/default_coffee.jpg',
            'Tés e Infusiones': 'src/img/contenido/default_tea.jpg',
            'Pastelería': 'src/img/contenido/default_pastry.jpg',
            'Sandwiches': 'src/img/contenido/default_sandwich.jpg',
            'Especiales': 'src/img/contenido/default_special.jpg'
        };
        
        const category = product.categoryName || 'Especiales';
        return defaultImages[category] || 'src/img/contenido/default_product.jpg';
    }
    
    getStockStatus(stock) {
        if (stock === 0 || stock === null) {
            return { class: 'bg-danger', text: 'Agotado' };
        } else if (stock <= 5) {
            return { class: 'bg-warning text-dark', text: `${stock} disponibles` };
        } else {
            return { class: 'bg-success', text: 'En stock' };
        }
    }
    
    generateRating(rating) {
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 !== 0;
        const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
        
        let html = '';
        for (let i = 0; i < fullStars; i++) {
            html += '<i class="bi bi-star-fill"></i>';
        }
        if (hasHalfStar) {
            html += '<i class="bi bi-star-half"></i>';
        }
        for (let i = 0; i < emptyStars; i++) {
            html += '<i class="bi bi-star"></i>';
        }
        
        return html;
    }
    
    setupEventListeners() {
        // Search functionality
        const searchInput = document.getElementById('search-input');
        const searchButton = document.getElementById('search-button');
        
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.searchProducts(e.target.value);
            });
            
            searchInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.searchProducts(e.target.value);
                }
            });
        }
        
        if (searchButton) {
            searchButton.addEventListener('click', () => {
                const searchTerm = searchInput.value;
                this.searchProducts(searchTerm);
            });
        }
        
        // SOLUCIÓN: Usar event delegation único para evitar duplicación
        this.setupGlobalEventListeners();
        
        // Initialize filters
        this.setupFilters();
    }
    
    // NUEVO MÉTODO: Event listeners globales que no se duplican
    setupGlobalEventListeners() {
        // Quantity controls - event delegation
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('quantity-btn')) {
                const input = e.target.parentElement.querySelector('.quantity-input');
                let value = parseInt(input.value);
                
                if (e.target.textContent === '+') {
                    value++;
                } else if (e.target.textContent === '-' && value > 1) {
                    value--;
                }
                
                input.value = value;
            }
        });
        
        // Cart buttons - event delegation único
        document.addEventListener('click', (e) => {
            const cartBtn = e.target.closest('.cart-btn');
            if (cartBtn && !cartBtn.disabled) {
                e.preventDefault();
                e.stopPropagation(); // Prevenir múltiples ejecuciones
                
                const productId = cartBtn.dataset.productId;
                const productName = cartBtn.dataset.productName;
                const productPrice = cartBtn.dataset.productPrice;
                const productImage = cartBtn.dataset.productImage;
                const quantity = parseInt(cartBtn.parentElement.querySelector('.quantity-input').value);
                
                console.log('Agregando producto desde carta (event delegation único):', {
                    productId,
                    productName,
                    productPrice,
                    productImage,
                    quantity
                });
                
                cartManager.addToCart(productId, productName, productPrice, productImage, quantity);
            }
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
                const productImage = button.getAttribute('data-product-image');
                const productStock = button.getAttribute('data-product-stock');
                
                console.log('Datos del modal:', {
                    productId,
                    productName,
                    productImage,
                    productPrice
                });
                
                // Update modal content
                document.getElementById('modal-product-name').textContent = productName;
                document.getElementById('modal-product-description').textContent = productDescription;
                document.getElementById('modal-product-size').textContent = productSize;
                document.getElementById('modal-product-price').textContent = `S/ ${parseFloat(productPrice).toFixed(2)}`;
                
                const modalImage = document.getElementById('modal-product-image');
                if (productImage) {
                    modalImage.src = productImage;
                    modalImage.alt = productName;
                    modalImage.style.display = 'block';
                } else {
                    modalImage.style.display = 'none';
                }
                
                // Setup add to cart button in modal - con clonación para limpiar listeners anteriores
                const modalAddBtn = document.getElementById('modal-add-to-cart-btn');
                const newBtn = modalAddBtn.cloneNode(true);
                modalAddBtn.parentNode.replaceChild(newBtn, modalAddBtn);
                
                newBtn.onclick = (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    
                    const quantity = parseInt(document.getElementById('modal-product-quantity').value);
                    console.log('Agregando desde modal:', { productId, productName, productPrice, productImage, quantity });
                    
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
            });
        }
    }
    
    setupFilters() {
        const searchInput = document.getElementById('search-input');
        const priceRange = document.getElementById('price-range');
        const priceValue = document.getElementById('price-value');
        const sortSelect = document.getElementById('sort-select');
        const clearFiltersBtn = document.getElementById('clear-filters');
        
        if (priceRange && priceValue) {
            priceRange.addEventListener('input', () => {
                priceValue.textContent = `S/ ${priceRange.value}`;
                this.applyFilters();
            });
        }
        
        if (searchInput) {
            searchInput.addEventListener('input', () => {
                this.applyFilters();
            });
        }
        
        if (sortSelect) {
            sortSelect.addEventListener('change', () => {
                this.applyFilters();
            });
        }
        
        if (clearFiltersBtn) {
            clearFiltersBtn.addEventListener('click', () => {
                this.clearFilters();
            });
        }
        
        // Agregar event listeners para los checkboxes de filtros
        document.querySelectorAll('.filter-type, .filter-brand').forEach(checkbox => {
            checkbox.addEventListener('change', () => {
                this.applyFilters();
            });
        });
    }
    
    applyFilters() {
        const searchInput = document.getElementById('search-input');
        const priceRange = document.getElementById('price-range');
        const sortSelect = document.getElementById('sort-select');
        
        if (!searchInput || !priceRange) return;
        
        const searchTerm = searchInput.value.toLowerCase();
        const maxPrice = parseFloat(priceRange.value);
        const sortBy = sortSelect ? sortSelect.value : 'default';
        
        // Obtener tipos y marcas seleccionados
        const selectedTypes = Array.from(document.querySelectorAll('.filter-type:checked'))
            .map(checkbox => checkbox.value.toLowerCase());
            
        const selectedBrands = Array.from(document.querySelectorAll('.filter-brand:checked'))
            .map(checkbox => checkbox.value.toLowerCase());
        
        // Aplicar filtros a todos los productos en el tab activo
        const activeTab = document.querySelector('.tab-pane.active');
        if (!activeTab) return;
        
        const productCards = activeTab.querySelectorAll('.product-card-container');
        let visibleCount = 0;
        
        productCards.forEach(card => {
            const productName = card.dataset.name;
            const productCategory = card.dataset.category;
            const productPrice = parseFloat(card.dataset.price);
            
            const matchesSearch = searchTerm === '' || 
                productName.includes(searchTerm) ||
                (productCategory && productCategory.includes(searchTerm));
                
            const matchesPrice = productPrice <= maxPrice;
            const matchesType = selectedTypes.length === 0 || selectedTypes.some(type => 
                productName.includes(type) || 
                (productCategory && productCategory.includes(type))
            );
            const matchesBrand = selectedBrands.length === 0 || selectedBrands.some(brand => 
                productName.includes(brand) || 
                (productCategory && productCategory.includes(brand))
            );
            
            if (matchesSearch && matchesPrice && matchesType && matchesBrand) {
                card.style.display = 'block';
                visibleCount++;
            } else {
                card.style.display = 'none';
            }
        });
        
        // Ordenar productos
        if (sortBy !== 'default') {
            this.sortProducts(sortBy, activeTab);
        }
        
        // Actualizar contador
        const productCount = activeTab.querySelector('.product-count');
        if (productCount) {
            productCount.textContent = `Mostrando ${visibleCount} productos`;
        }
    }
    
    sortProducts(sortBy, activeTab) {
        const productContainer = activeTab.querySelector('.row');
        if (!productContainer) return;
        
        const productCards = Array.from(productContainer.querySelectorAll('.product-card-container'));
        
        productCards.sort((a, b) => {
            switch(sortBy) {
                case 'price-desc':
                    return parseFloat(b.dataset.price) - parseFloat(a.dataset.price);
                case 'price-asc':
                    return parseFloat(a.dataset.price) - parseFloat(b.dataset.price);
                case 'rating':
                    return parseFloat(b.dataset.rating) - parseFloat(a.dataset.rating);
                case 'name':
                    return a.dataset.name.localeCompare(b.dataset.name);
                default:
                    return 0;
            }
        });
        
        productCards.forEach(card => {
            productContainer.appendChild(card);
        });
    }
    
    clearFilters() {
        const searchInput = document.getElementById('search-input');
        const priceRange = document.getElementById('price-range');
        const priceValue = document.getElementById('price-value');
        const sortSelect = document.getElementById('sort-select');
        
        if (searchInput) searchInput.value = '';
        if (priceRange) {
            priceRange.value = 50;
            priceValue.textContent = 'S/ 50';
        }
        if (sortSelect) sortSelect.value = 'default';
        
        // Desmarcar checkboxes
        document.querySelectorAll('.filter-type:checked, .filter-brand:checked').forEach(checkbox => {
            checkbox.checked = false;
        });
        
        this.applyFilters();
    }
    
    searchProducts(searchTerm) {
        if (!searchTerm.trim()) {
            this.applyFilters();
            return;
        }
        
        const term = searchTerm.toLowerCase();
        this.applyFilters(); // Los filtros ya incluyen la búsqueda
    }
    
    showProductsError() {
        const container = document.getElementById('categoryTabsContent');
        if (container) {
            container.innerHTML = `
                <div class="col-12 text-center">
                    <div class="alert alert-warning">
                        <i class="bi bi-exclamation-triangle me-2"></i>
                        No se pudieron cargar los productos. Por favor, intente más tarde.
                    </div>
                </div>
            `;
        }
    }
    
    updateCartCount() {
        cartManager.updateCartUI();
    }

    showToast(message, type = 'success') {
        cartManager.showToast(message, type);
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    new CartaPage();
});