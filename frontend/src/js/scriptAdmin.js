document.addEventListener('DOMContentLoaded', function () {
    // Variables globales
    const sidebar = document.getElementById('admin-sidebar-fixed');
    const toggleBtn = document.getElementById('sidebarToggle');
    const bodyEl = document.body;
    const nav = document.getElementById('admin-nav');
    const sidebarItems = Array.from(nav.querySelectorAll('.sidebar-item'));
    const sections = Array.from(document.querySelectorAll('.admin-content.section'));
    const STORAGE_KEY = 'kizzez_sidebar_collapsed';
    const token = localStorage.getItem('authToken');
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    if (!token || user.role !== 'ADMIN') {
        window.location.href = 'login.html';
        return;
    }
    
    // Datos
    let categories = [];
    let products = [];
    let users = [];
    let orders = [];
    let coupons = [];
    let activityLogs = JSON.parse(localStorage.getItem('kizzez_activity_logs') || '[]');

    // Marcar página como con sidebar (para margenes)
    bodyEl.classList.add('page-with-sidebar');

    // ========== SIDEBAR TOGGLE ==========
    function initSidebar() {
        const sidebar = document.getElementById('admin-sidebar-fixed');
        const toggleBtn = document.getElementById('sidebarToggle');
        const bodyEl = document.body;
        const STORAGE_KEY = 'kizzez_sidebar_collapsed';

        // Cargar estado guardado
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved === 'true') {
            sidebar.classList.add('collapsed');
            bodyEl.classList.add('sidebar-collapsed');
            toggleBtn.setAttribute('aria-expanded', 'false');
        } else {
            sidebar.classList.remove('collapsed');
            bodyEl.classList.remove('sidebar-collapsed');
            toggleBtn.setAttribute('aria-expanded', 'true');
        }

        // Toggle handler CORREGIDO
        toggleBtn.addEventListener('click', function (e) {
            e.preventDefault();
            e.stopPropagation();
            
            const isCollapsed = sidebar.classList.contains('collapsed');
            
            if (isCollapsed) {
                // Expandir
                sidebar.classList.remove('collapsed');
                bodyEl.classList.remove('sidebar-collapsed');
                toggleBtn.setAttribute('aria-expanded', 'true');
                localStorage.setItem(STORAGE_KEY, 'false');
            } else {
                // Colapsar
                sidebar.classList.add('collapsed');
                bodyEl.classList.add('sidebar-collapsed');
                toggleBtn.setAttribute('aria-expanded', 'false');
                localStorage.setItem(STORAGE_KEY, 'true');
            }
            
            initSidebar();
            // Actualizar tooltips
            initTooltips();
        });

        // === AGREGAR ESTO: Click en el logo para abrir/cerrar sidebar ===
        const logoElement = document.querySelector('.sidebar-top .d-flex.align-items-center.gap-2');
        if (logoElement) {
            logoElement.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();
                
                // Agregar animación visual al logo
                this.classList.add('logo-click-animation');
                setTimeout(() => {
                    this.classList.remove('logo-click-animation');
                }, 300);
                
                // Toggle del sidebar similar al botón
                const isCollapsed = sidebar.classList.contains('collapsed');
                
                if (isCollapsed) {
                    // Expandir
                    sidebar.classList.remove('collapsed');
                    bodyEl.classList.remove('sidebar-collapsed');
                    toggleBtn.setAttribute('aria-expanded', 'true');
                    localStorage.setItem(STORAGE_KEY, 'false');
                } else {
                    // Colapsar
                    sidebar.classList.add('collapsed');
                    bodyEl.classList.add('sidebar-collapsed');
                    toggleBtn.setAttribute('aria-expanded', 'false');
                    localStorage.setItem(STORAGE_KEY, 'true');
                }
                
                // Actualizar tooltips
                initTooltips();
            });
        }

        // Cerrar sidebar en móviles al hacer clic fuera
        document.addEventListener('click', function (e) {
            if (window.innerWidth <= 991 && 
                !sidebar.contains(e.target) && 
                !toggleBtn.contains(e.target) &&
                sidebar.classList.contains('open')) {
                sidebar.classList.remove('open');
            }
        });
    }

    // Cargar estado guardado
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'true') {
        sidebar.classList.add('collapsed');
        bodyEl.classList.add('sidebar-collapsed');
        toggleBtn.setAttribute('aria-expanded', 'false');
    }

    // Inicializar tooltips
    function initTooltips() {
        const tipTriggerList = [].slice.call(document.querySelectorAll('#admin-sidebar-fixed [data-bs-toggle="tooltip"]'));
        tipTriggerList.forEach(el => {
            if (el._tooltipInstance) {
                try { el._tooltipInstance.dispose(); } catch(e) {}
            }
            el._tooltipInstance = new bootstrap.Tooltip(el, { trigger: 'hover focus' });
        });
    }
    initSidebar();
    initTooltips();

    // Toggle handler
    toggleBtn.addEventListener('click', function (e) {
        if (window.innerWidth <= 991) {
            sidebar.classList.toggle('open');
            return;
        }
        const collapsedNow = !sidebar.classList.contains('collapsed');
        if (collapsedNow) {
            sidebar.classList.add('collapsed');
            bodyEl.classList.add('sidebar-collapsed');
            toggleBtn.setAttribute('aria-expanded', 'false');
            localStorage.setItem(STORAGE_KEY, 'true');
        } else {
            sidebar.classList.remove('collapsed');
            bodyEl.classList.remove('sidebar-collapsed');
            toggleBtn.setAttribute('aria-expanded', 'true');
            localStorage.setItem(STORAGE_KEY, 'false');
        }
    });

    // Responsive: cerrar sidebar por defecto en moviles y ajustar clases
    function handleResize() {
        if (window.innerWidth <= 991) {
            bodyEl.classList.remove('sidebar-overlay');
            bodyEl.classList.remove('sidebar-collapsed');
        }
    }
    window.addEventListener('resize', handleResize);
    handleResize();

    // Cerrar overlay si clic fuera (mobile)
    document.addEventListener('click', function (e) {
        if (window.innerWidth <= 991) {
            if (!sidebar.contains(e.target) && !toggleBtn.contains(e.target)) {
                sidebar.classList.remove('open');
            }
        }
    });

    // Navegación: mostrar/ocultar secciones
    async function showSection(id) {
        sections.forEach(sec => {
            if (sec.id === id) {
                sec.classList.add('active');
                sec.removeAttribute('aria-hidden');
            } else {
                sec.classList.remove('active');
                sec.setAttribute('aria-hidden', 'true');
            }
        });
        
        // Cargar datos específicos de la sección
        try {
            if (id === 'dashboard') {
                await renderDashboard();
            } else if (id === 'products') {
                await renderProducts();
                initProductFilters();
            } else if (id === 'orders') {
                await renderOrders();
                initOrderFilters(); // Inicializar filtros de pedidos
            } else if (id === 'earnings') {
                await renderEarningsReport();
            } else if (id === 'users') {
                await renderUsers();
                initUserFilters();
            } else if (id === 'coupons') {
                await renderCoupons();
            } else if (id === 'activity') {
                await renderActivityLog();
            }
        } catch (error) {
            console.error(`Error loading section ${id}:`, error);
            showToast('Error al cargar los datos', 'danger');
        }
    }

    // Inicial: asegurar que la sección dashboard esté visible
    showSection('dashboard');

    // Click en items del sidebar
    nav.addEventListener('click', function (e) {
        const item = e.target.closest('.sidebar-item');
        if (!item) return;
        e.preventDefault();
        
        sidebarItems.forEach(i => i.classList.remove('active'));
        item.classList.add('active');

        const section = item.getAttribute('data-section');
        if (section) {
            showSection(section);
            if (window.innerWidth <= 991) sidebar.classList.remove('open');
        }
    });

    // Botón de cerrar sesión
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function() {
            AuthHelper.logout();
        });
    }

    // Función para mostrar notificaciones
    function showToast(message, type = 'info') {
        const toastContainer = document.getElementById('toastContainer');
        const toastEl = document.createElement('div');
        toastEl.className = `toast align-items-center text-bg-${type} border-0`;
        toastEl.setAttribute('role', 'alert');
        toastEl.setAttribute('aria-live', 'assertive');
        toastEl.setAttribute('aria-atomic', 'true');
        
        toastEl.innerHTML = `
            <div class="d-flex">
                <div class="toast-body">
                    ${message}
                </div>
                <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
            </div>
        `;
        
        toastContainer.appendChild(toastEl);
        const toast = new bootstrap.Toast(toastEl, { delay: 3000 });
        toast.show();
        
        toastEl.addEventListener('hidden.bs.toast', function() {
            toastContainer.removeChild(toastEl);
        });
    }

    // ========== DASHBOARD CORREGIDO PARA DATOS REALES ==========
    async function renderDashboard() {
        try {
            const [usersData, productsData, ordersData] = await Promise.all([
                AdminAPI.getUsers(),
                AdminAPI.getProducts(),
                AdminAPI.getOrders()
            ]);
            
            console.log('Datos cargados:', { users: usersData, products: productsData, orders: ordersData });
            
            // Contar usuarios registrados (rol CLIENTE)
            const registeredUsers = usersData.filter(user => user.role === 'CLIENTE').length;
            
            // Calcular ventas de hoy
            const today = new Date().toDateString();
            const todayOrders = ordersData.filter(order => {
                if (!order.createdAt) return false;
                const orderDate = new Date(order.createdAt).toDateString();
                return today === orderDate;
            });
            const todaySales = todayOrders.reduce((sum, order) => sum + (order.totalAmount || 0), 0);

            // Calcular total de stock
            const totalStock = productsData.reduce((sum, product) => sum + (product.stockQuantity || 0), 0);

            // Actualizar estadísticas
            document.getElementById('stat-orders').textContent = ordersData.length;
            document.getElementById('stat-orders-today').textContent = todayOrders.length;
            document.getElementById('stat-revenue').textContent = `S/ ${todaySales.toFixed(2)}`;
            document.getElementById('stat-avg').textContent = `S/ ${(todaySales / (todayOrders.length || 1)).toFixed(2)}`;
            document.getElementById('stat-products').textContent = productsData.length;
            document.getElementById('stat-stock').textContent = totalStock;
            document.getElementById('stat-users').textContent = registeredUsers;

            // Renderizar gráfica de ventas
            await renderSalesChart(ordersData);

            // Cargar pedidos recientes (SOLO 4)
            const dashboardOrdersBody = document.getElementById('dashboard-recent-orders');
            dashboardOrdersBody.innerHTML = '';
            
            const recentOrders = ordersData
                .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
                .slice(0, 4); // SOLO 4 PEDIDOS
                
            recentOrders.forEach(order => {
                const row = document.createElement('tr');
                const orderDateTime = formatDateTime(order.createdAt);
                
                row.innerHTML = `
                    <td>#${order.orderNumber || order.id || 'N/A'}</td>
                    <td>${order.customerName || order.customer?.name || 'Cliente'}</td>
                    <td>S/ ${(order.totalAmount || 0).toFixed(2)}</td>
                    <td><span class="badge status-${(order.status || 'PENDING').toLowerCase()}">${getStatusText(order.status)}</span></td>
                    <td><small>${orderDateTime}</small></td>
                    <td>
                        <div class="action-buttons">
                            <button class="btn btn-sm btn-outline-secondary btn-view" data-id="${order.id}" data-type="order">
                                <i class="bi bi-eye"></i>
                            </button>
                            <button class="btn btn-sm btn-outline-warning btn-edit-status-modal" data-id="${order.id}" data-status="${order.status}">
                                <i class="bi bi-arrow-repeat"></i>
                            </button>
                        </div>
                    </td>
                `;
                dashboardOrdersBody.appendChild(row);
            });

            // Mostrar alertas de bajo stock
            await renderStockAlerts(productsData);

            // Cargar actividad reciente (4 actividades)
            await renderRecentActivity();

        } catch (error) {
            console.error('Error loading dashboard:', error);
            showToast('Error al cargar el dashboard', 'danger');
        }
    }

    // ========== GRÁFICA DE VENTAS CORREGIDA PARA DATOS REALES ==========
    async function renderSalesChart(ordersData = null) {
        try {
            if (!ordersData) {
                ordersData = await AdminAPI.getOrders();
            }
            
            console.log('Datos de pedidos para gráfica:', ordersData);

            // Usar TODOS los pedidos, no solo los completados
            const allOrders = ordersData;

            // Agrupar ventas por producto - CORREGIDO
            const productSales = {};
            
            allOrders.forEach(order => {
                // Manejar diferentes estructuras de orderItems
                const items = order.orderItems || order.items || [];
                
                if (items && items.length > 0) {
                    items.forEach(item => {
                        // Manejar diferentes estructuras de items
                        const productId = item.productId || item.product?.id || 'unknown';
                        const productName = item.productName || item.product?.name || `Producto ${productId}`;
                        const quantity = item.quantity || 1;
                        
                        if (!productSales[productName]) {
                            productSales[productName] = {
                                name: productName,
                                quantity: 0
                            };
                        }
                        productSales[productName].quantity += quantity;
                    });
                } else {
                    // Si no hay items, contar el pedido como 1 venta genérica
                    const productName = 'Ventas generales';
                    if (!productSales[productName]) {
                        productSales[productName] = {
                            name: productName,
                            quantity: 0
                        };
                    }
                    productSales[productName].quantity += 1;
                }
            });

            console.log('Datos agrupados para gráfica:', productSales);

            // Preparar datos para la gráfica
            const productNames = [];
            const salesData = [];
            const backgroundColors = [
                '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', 
                '#FFEAA7', '#DDA0DD', '#98D8C8', '#F7DC6F',
                '#F8B195', '#C06C84', '#6C5B7B', '#355C7D'
            ];

            // Ordenar productos por cantidad vendida (descendente)
            const sortedProducts = Object.values(productSales)
                .sort((a, b) => b.quantity - a.quantity)
                .slice(0, 8);

            sortedProducts.forEach((product, index) => {
                productNames.push(product.name);
                salesData.push(product.quantity);
            });

            // Si no hay datos, mostrar mensaje
            const salesChartWrapper = document.getElementById('salesChartWrapper');
            const salesChartFallback = document.getElementById('salesChartFallback');
            const salesChartCanvas = document.getElementById('salesChart');

            if (productNames.length === 0 || salesData.reduce((a, b) => a + b, 0) === 0) {
                if (salesChartCanvas) salesChartCanvas.style.display = 'none';
                if (salesChartFallback) {
                    salesChartFallback.classList.remove('visually-hidden');
                    salesChartFallback.textContent = 'No hay datos de ventas disponibles. Los pedidos no contienen información de productos.';
                }
                return;
            }

            if (salesChartCanvas) salesChartCanvas.style.display = 'block';
            if (salesChartFallback) salesChartFallback.classList.add('visually-hidden');

            // Destruir gráfica anterior si existe
            if (window.salesChartInstance) {
                window.salesChartInstance.destroy();
            }

            // Crear nueva gráfica
            const ctx = salesChartCanvas.getContext('2d');
            window.salesChartInstance = new Chart(ctx, {
                type: 'bar',
                data: {
                    labels: productNames,
                    datasets: [{
                        label: 'Unidades Vendidas',
                        data: salesData,
                        backgroundColor: backgroundColors.slice(0, productNames.length),
                        borderColor: backgroundColors.slice(0, productNames.length).map(color => color),
                        borderWidth: 2,
                        borderRadius: 8,
                        borderSkipped: false
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            display: false
                        },
                        title: {
                            display: true,
                            text: 'Ventas por Producto',
                            color: '#3c2a21',
                            font: {
                                size: 16,
                                weight: 'bold'
                            }
                        },
                        tooltip: {
                            backgroundColor: 'rgba(0, 0, 0, 0.8)',
                            titleColor: '#f59e0b',
                            bodyColor: '#ffffff',
                            borderColor: '#f59e0b',
                            borderWidth: 1,
                            callbacks: {
                                label: function(context) {
                                    return `Unidades vendidas: ${context.parsed.y}`;
                                }
                            }
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            ticks: {
                                stepSize: 1,
                                color: '#334155'
                            },
                            grid: {
                                color: 'rgba(0, 0, 0, 0.1)'
                            }
                        },
                        x: {
                            ticks: {
                                color: '#334155',
                                maxRotation: 45
                            },
                            grid: {
                                color: 'rgba(0, 0, 0, 0.1)'
                            }
                        }
                    },
                    animation: {
                        duration: 1000,
                        easing: 'easeOutQuart'
                    }
                }
            });

        } catch (error) {
            console.error('Error rendering sales chart:', error);
            const salesChartFallback = document.getElementById('salesChartFallback');
            if (salesChartFallback) {
                salesChartFallback.classList.remove('visually-hidden');
                salesChartFallback.textContent = 'Error al cargar la gráfica de ventas: ' + error.message;
            }
        }
    }

    // ========== ALERTAS DE STOCK BAJO ==========
    async function renderStockAlerts(productsData = null) {
        try {
            if (!productsData) {
                productsData = await AdminAPI.getProducts();
            }
            const lowStockProducts = productsData.filter(product => (product.stockQuantity || 0) <= 3);
            const alertsList = document.getElementById('alertsList');
            
            if (!alertsList) return;
            
            alertsList.innerHTML = '';

            if (lowStockProducts.length === 0) {
                alertsList.innerHTML = `
                    <li class="mb-2">
                        <div class="alert alert-success d-flex align-items-center p-2" role="alert">
                            <i class="bi bi-check-circle me-2"></i>
                            <div class="small">No hay alertas de stock bajo</div>
                        </div>
                    </li>
                `;
                return;
            }

            lowStockProducts.forEach(product => {
                const alertItem = document.createElement('li');
                alertItem.className = 'mb-2';
                
                let alertType = 'warning';
                let icon = 'bi-exclamation-triangle';
                let message = 'Stock bajo';
                
                if (product.stockQuantity === 0) {
                    alertType = 'danger';
                    icon = 'bi-exclamation-octagon';
                    message = 'Stock agotado';
                } else if (product.stockQuantity === 1) {
                    alertType = 'danger';
                    icon = 'bi-exclamation-triangle-fill';
                    message = 'Última unidad';
                }
                
                alertItem.innerHTML = `
                    <div class="alert alert-${alertType} d-flex align-items-center p-2" role="alert">
                        <i class="bi ${icon} me-2"></i>
                        <div class="small flex-grow-1">
                            <strong>${message}:</strong> ${product.name}<br>
                            <small>Stock actual: ${product.stockQuantity} unidades</small>
                        </div>
                    </div>
                `;
                alertsList.appendChild(alertItem);
            });

        } catch (error) {
            console.error('Error loading stock alerts:', error);
            const alertsList = document.getElementById('alertsList');
            if (alertsList) {
                alertsList.innerHTML = `
                    <li class="mb-2">
                        <div class="alert alert-danger d-flex align-items-center p-2" role="alert">
                            <i class="bi bi-exclamation-triangle me-2"></i>
                            <div class="small">Error al cargar las alertas de stock</div>
                        </div>
                    </li>
                `;
            }
        }
    }

    // ========== ACTIVIDAD RECIENTE (4 ACTIVIDADES) ==========
    async function renderRecentActivity() {
        try {
            const activityFeed = document.getElementById('activityFeed');
            
            if (!activityFeed) return;
            
            activityFeed.innerHTML = '';

            // Si no hay actividades, mostrar mensaje
            if (!activityLogs || activityLogs.length === 0) {
                activityFeed.innerHTML = `
                    <div class="text-center text-muted py-4">
                        <i class="bi bi-clock-history display-4 d-block mb-2"></i>
                        <p>No hay actividad reciente</p>
                    </div>
                `;
                return;
            }

            // Ordenar por fecha descendente y tomar las 4 más recientes
            const recentActivities = activityLogs
                .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
                .slice(0, 4);

            recentActivities.forEach(activity => {
                const activityItem = document.createElement('div');
                activityItem.className = 'activity-item mb-3 p-3 rounded cursor-pointer';
                activityItem.style.cursor = 'pointer';
                activityItem.addEventListener('click', () => {
                    // Redirigir a la sección de actividad
                    const activityTab = document.querySelector('[data-section="activity"]');
                    if (activityTab) {
                        activityTab.click();
                    }
                });
                
                // Determinar icono y color según el tipo de actividad
                let icon = 'bi-info-circle';
                let textColor = 'text-primary';
                
                if (activity.action.includes('crear') || activity.action.includes('agregar') || activity.action.includes('añadió') || activity.action.includes('nuevo') || activity.action.includes('creó')) {
                    icon = 'bi-plus-circle';
                    textColor = 'text-success';
                } else if (activity.action.includes('editar') || activity.action.includes('modificar') || activity.action.includes('actualizó') || activity.action.includes('modificó')) {
                    icon = 'bi-pencil';
                    textColor = 'text-warning';
                } else if (activity.action.includes('eliminar') || activity.action.includes('eliminó') || activity.action.includes('borró')) {
                    icon = 'bi-trash';
                    textColor = 'text-danger';
                } else if (activity.action.includes('descargar') || activity.action.includes('descargó') || activity.action.includes('exportó')) {
                    icon = 'bi-download';
                    textColor = 'text-info';
                } else if (activity.action.includes('iniciar') || activity.action.includes('inició') || activity.action.includes('sesión')) {
                    icon = 'bi-play-circle';
                    textColor = 'text-success';
                } else if (activity.action.includes('cerrar') || activity.action.includes('cerró')) {
                    icon = 'bi-power';
                    textColor = 'text-secondary';
                }
                
                activityItem.innerHTML = `
                    <div class="d-flex align-items-start">
                        <i class="bi ${icon} ${textColor} me-2 flex-shrink-0 mt-1 fs-5"></i>
                        <div class="flex-grow-1">
                            <div class="d-flex justify-content-between align-items-start">
                                <strong class="text-dark">${activity.userName || 'Administrador'}</strong>
                                <small class="text-muted">${formatTimeAgo(activity.timestamp)}</small>
                            </div>
                            <span class="text-dark">${activity.action}</span>
                            ${activity.details ? `<br><small class="text-muted">${activity.details}</small>` : ''}
                        </div>
                    </div>
                `;
                activityFeed.appendChild(activityItem);
            });

        } catch (error) {
            console.error('Error loading recent activity:', error);
            const activityFeed = document.getElementById('activityFeed');
            if (activityFeed) {
                activityFeed.innerHTML = `
                    <div class="text-center text-danger py-4">
                        <i class="bi bi-exclamation-triangle display-4 d-block mb-2"></i>
                        <p>Error al cargar la actividad reciente</p>
                    </div>
                `;
            }
        }
    }

    // ========== REGISTRO DE ACTIVIDADES LOCAL ==========
    async function logActivity(action, details = '') {
        try {
            const user = AuthHelper.getUser();
            const activity = {
                userName: user ? user.username : 'Administrador',
                action: action,
                details: details,
                timestamp: new Date().toISOString()
            };
            
            // Guardar en localStorage
            activityLogs.unshift(activity);
            // Mantener solo las últimas 100 actividades
            if (activityLogs.length > 100) {
                activityLogs = activityLogs.slice(0, 100);
            }
            localStorage.setItem('kizzez_activity_logs', JSON.stringify(activityLogs));
            
            // Actualizar el feed de actividad si estamos en el dashboard
            if (document.getElementById('dashboard') && document.getElementById('dashboard').classList.contains('active')) {
                await renderRecentActivity();
            }
        } catch (error) {
            console.error('Error logging activity:', error);
        }
    }

    // ========== PRODUCTOS CON FILTROS FUNCIONALES ==========
    async function renderProducts() {
        try {
            products = await AdminAPI.getProducts();
            const productsTableBody = document.getElementById('products-table-body');
            if (!productsTableBody) return;
            
            productsTableBody.innerHTML = '';
            
            products.forEach(p => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td><img src="${p.imageUrl || '/frontend/public/img/productos/producto01.png'}" class="product-image-preview" alt="${p.name}"></td>
                    <td>${p.name}</td>
                    <td>${p.categoryName || 'Sin categoría'}</td>
                    <td>S/ ${(p.price || 0).toFixed(2)}</td>
                    <td>${p.stockQuantity || 0} ${(p.stockQuantity || 0) <= 3 ? '<span class="badge badge-stock-low">Bajo</span>' : ''}</td>
                    <td>${p.isAvailable ? '<span class="badge bg-success">Activo</span>' : '<span class="badge bg-secondary">Inactivo</span>'}</td>
                    <td>
                        <div class="action-buttons">
                            <button class="btn btn-sm btn-outline-secondary btn-view" data-id="${p.id}" data-type="product">
                                <i class="bi bi-eye"></i>
                            </button>
                            <button class="btn btn-sm btn-outline-warning btn-edit" data-id="${p.id}" data-type="product">
                                <i class="bi bi-pencil"></i>
                            </button>
                            <button class="btn btn-sm btn-outline-danger btn-delete" data-id="${p.id}" data-type="product">
                                <i class="bi bi-trash"></i>
                            </button>
                        </div>
                    </td>
                `;
                productsTableBody.appendChild(tr);
            });

            // Inicializar filtros
            initProductFilters();

        } catch (error) {
            console.error('Error loading products:', error);
            showToast('Error al cargar los productos', 'danger');
        }
    }

    // ========== FILTROS DE PRODUCTOS 100% FUNCIONALES ==========
    function initProductFilters() {
        const searchInput = document.getElementById('searchInput');
        const filterCategory = document.getElementById('filterCategory');
        const filterStatus = document.getElementById('filterStatus');

        if (searchInput) {
            searchInput.addEventListener('input', filterProducts);
        }
        if (filterCategory) {
            filterCategory.addEventListener('change', filterProducts);
        }
        if (filterStatus) {
            filterStatus.addEventListener('change', filterProducts);
        }

        // Cargar categorías en el filtro
        loadCategoriesForFilter();
    }

    function filterProducts() {
        const searchTerm = document.getElementById('searchInput').value.toLowerCase();
        const categoryFilter = document.getElementById('filterCategory').value;
        const statusFilter = document.getElementById('filterStatus').value;

        const productsTableBody = document.getElementById('products-table-body');
        if (!productsTableBody) return;

        const rows = productsTableBody.getElementsByTagName('tr');

        for (let row of rows) {
            const name = row.cells[1].textContent.toLowerCase();
            const category = row.cells[2].textContent;
            const status = row.cells[5].textContent.includes('Activo') ? 'true' : 'false';

            const matchesSearch = name.includes(searchTerm);
            const matchesCategory = !categoryFilter || category === categoryFilter;
            const matchesStatus = !statusFilter || status === statusFilter;

            row.style.display = matchesSearch && matchesCategory && matchesStatus ? '' : 'none';
        }
    }

    async function loadCategoriesForFilter() {
        try {
            const categories = await AdminAPI.getActiveCategories();
            const filterCategory = document.getElementById('filterCategory');
            if (!filterCategory) return;

            // Limpiar opciones excepto la primera
            while (filterCategory.children.length > 1) {
                filterCategory.removeChild(filterCategory.lastChild);
            }

            categories.forEach(cat => {
                const option = document.createElement('option');
                option.value = cat.name;
                option.textContent = cat.name;
                filterCategory.appendChild(option);
            });
        } catch (error) {
            console.error('Error loading categories for filter:', error);
        }
    }

    // ========== EDITAR PRODUCTO CORREGIDO ==========
    async function loadProductForEdit(productId) {
        try {
            const product = await AdminAPI.getProductById(productId);
            
            document.getElementById('productModalTitle').textContent = 'Editar Producto';
            document.getElementById('productId').value = product.id;
            document.getElementById('productName').value = product.name || '';
            document.getElementById('productDesc').value = product.description || '';
            document.getElementById('productPrice').value = product.price || '';
            document.getElementById('productStock').value = product.stockQuantity || '';
            document.getElementById('productImage').value = product.imageUrl || '';
            document.getElementById('productActive').checked = product.isAvailable !== false;
            
            // Cargar categorías y seleccionar la correcta
            await loadCategoriesForForm(product.categoryId);
            
            const modal = new bootstrap.Modal(document.getElementById('productModal'));
            modal.show();
            
        } catch (error) {
            console.error('Error loading product for edit:', error);
            showToast('Error al cargar el producto para editar', 'danger');
        }
    }

    async function loadCategoriesForForm(selectedCategoryId = null) {
        try {
            const categories = await AdminAPI.getActiveCategories();
            const categorySelect = document.getElementById('productCategory');
            if (!categorySelect) return;
            
            categorySelect.innerHTML = '<option value="">Seleccionar categoría</option>';
            
            categories.forEach(cat => {
                const option = document.createElement('option');
                option.value = cat.id;
                option.textContent = cat.name;
                if (selectedCategoryId && cat.id == selectedCategoryId) {
                    option.selected = true;
                }
                categorySelect.appendChild(option);
            });
        } catch (error) {
            console.error('Error loading categories for form:', error);
        }
    }

    // ========== FILTROS DE USUARIOS 100% FUNCIONALES ==========
    function initUserFilters() {
        const searchInput = document.getElementById('searchUsersInput');
        const filterStatus = document.getElementById('filterUserStatus');

        if (searchInput) {
            searchInput.addEventListener('input', filterUsers);
        }
        if (filterStatus) {
            filterStatus.addEventListener('change', filterUsers);
        }
    }

    function filterUsers() {
        const searchTerm = document.getElementById('searchUsersInput').value.toLowerCase();
        const statusFilter = document.getElementById('filterUserStatus').value;

        // Aplicar a ambas tablas: registered-users-table-body y admin-users-table-body
        const tables = ['registered-users-table-body', 'admin-users-table-body'];
        
        tables.forEach(tableId => {
            const tbody = document.getElementById(tableId);
            if (!tbody) return;

            const rows = tbody.getElementsByTagName('tr');
            for (let row of rows) {
                const name = row.cells[1].textContent.toLowerCase() + ' ' + row.cells[2].textContent.toLowerCase();
                const email = row.cells[4].textContent.toLowerCase();
                const status = row.cells[6].textContent.includes('Activo') ? 'true' : 'false';

                const matchesSearch = name.includes(searchTerm) || email.includes(searchTerm);
                const matchesStatus = !statusFilter || status === statusFilter;

                row.style.display = matchesSearch && matchesStatus ? '' : 'none';
            }
        });
    }

    // ========== REPORTE DE GANANCIAS CORREGIDO PARA DATOS REALES ==========
    async function renderEarningsReport() {
        try {
            const ordersData = await AdminAPI.getOrders();
            
            console.log('Datos de pedidos para reporte de ganancias:', ordersData);

            // Usar TODOS los pedidos, no solo los completados
            const allOrders = ordersData;
            
            // Calcular estadísticas
            const totalEarnings = allOrders.reduce((sum, order) => sum + (order.totalAmount || 0), 0);
            const totalOrders = allOrders.length;
            const avgPerOrder = totalOrders > 0 ? totalEarnings / totalOrders : 0;

            // Actualizar estadísticas
            document.getElementById('total-orders').textContent = totalOrders;
            document.getElementById('total-earnings').textContent = `S/ ${totalEarnings.toFixed(2)}`;
            document.getElementById('avg-per-order').textContent = `S/ ${avgPerOrder.toFixed(2)}`;

            // Calcular ganancias por producto - CORREGIDO
            const productEarnings = {};
            
            allOrders.forEach(order => {
                // Manejar diferentes estructuras de orderItems
                const items = order.orderItems || order.items || [];
                
                if (items && items.length > 0) {
                    items.forEach(item => {
                        // Manejar diferentes estructuras de items
                        const productName = item.productName || item.product?.name || `Producto ${item.productId || 'unknown'}`;
                        const productPrice = item.unitPrice || item.price || item.product?.price || 0;
                        const quantity = item.quantity || 1;
                        const subtotal = item.subtotal || (productPrice * quantity);
                        
                        if (!productEarnings[productName]) {
                            productEarnings[productName] = {
                                quantity: 0,
                                revenue: 0,
                                unitPrice: productPrice
                            };
                        }
                        productEarnings[productName].quantity += quantity;
                        productEarnings[productName].revenue += subtotal;
                    });
                } else {
                    // Si no hay items, contar el pedido como venta general
                    const productName = 'Ventas generales';
                    const productPrice = order.totalAmount || 0;
                    const quantity = 1;
                    const subtotal = order.totalAmount || 0;
                    
                    if (!productEarnings[productName]) {
                        productEarnings[productName] = {
                            quantity: 0,
                            revenue: 0,
                            unitPrice: productPrice
                        };
                    }
                    productEarnings[productName].quantity += quantity;
                    productEarnings[productName].revenue += subtotal;
                }
            });

            console.log('Datos de ganancias por producto:', productEarnings);

            // Renderizar tabla de ganancias
            const earningsTableBody = document.getElementById('earnings-table-body');
            if (earningsTableBody) {
                earningsTableBody.innerHTML = '';

                if (Object.keys(productEarnings).length === 0) {
                    earningsTableBody.innerHTML = `
                        <tr>
                            <td colspan="5" class="text-center py-4 text-muted">
                                No hay datos de ganancias disponibles. Los pedidos no contienen información de productos.
                            </td>
                        </tr>
                    `;
                    return;
                }

                // Ordenar productos por ganancia descendente
                const sortedProducts = Object.entries(productEarnings)
                    .sort((a, b) => b[1].revenue - a[1].revenue);

                sortedProducts.forEach(([productName, data]) => {
                    const percentage = totalEarnings > 0 ? (data.revenue / totalEarnings * 100) : 0;
                    const avgPrice = data.quantity > 0 ? data.revenue / data.quantity : data.unitPrice;
                    
                    const row = document.createElement('tr');
                    row.innerHTML = `
                        <td><strong>${productName}</strong></td>
                        <td class="text-center">${data.quantity}</td>
                        <td class="text-end">S/ ${avgPrice.toFixed(2)}</td>
                        <td class="text-end"><strong>S/ ${data.revenue.toFixed(2)}</strong></td>
                        <td class="text-center">
                            <span class="badge ${percentage > 10 ? 'bg-success' : percentage > 5 ? 'bg-warning' : 'bg-info'}">
                                ${percentage.toFixed(1)}%
                            </span>
                        </td>
                    `;
                    earningsTableBody.appendChild(row);
                });
            }

        } catch (error) {
            console.error('Error loading earnings report:', error);
            showToast('Error al cargar el reporte de ganancias: ' + error.message, 'danger');
        }
    }

    // ========== PEDIDOS - ACTUALIZACIÓN CON MODAL ==========
    async function renderOrders() {
        try {
            orders = await AdminAPI.getOrders();
            const ordersTableBody = document.getElementById('orders-table-body');
            if (!ordersTableBody) return;
            
            ordersTableBody.innerHTML = '';
            
            orders.forEach(order => {
                const row = document.createElement('tr');
                const orderDateTime = formatDateTime(order.createdAt);
                const itemsCount = order.orderItems ? order.orderItems.length : 0;
                
                row.innerHTML = `
                    <td>#${order.orderNumber || order.id}</td>
                    <td>${order.customerName || 'Cliente'}</td>
                    <td>${itemsCount} producto(s)</td>
                    <td>S/ ${(order.totalAmount || 0).toFixed(2)}</td>
                    <td><small>${orderDateTime}</small></td>
                    <td><span class="badge status-${(order.status || 'PENDING').toLowerCase()}">${getStatusText(order.status)}</span></td>
                    <td>
                        <div class="action-buttons">
                            <button class="btn btn-sm btn-outline-secondary btn-view" data-id="${order.id}" data-type="order">
                                <i class="bi bi-eye"></i>
                            </button>
                            <button class="btn btn-sm btn-outline-warning btn-edit-status-modal" data-id="${order.id}" data-status="${order.status}">
                                <i class="bi bi-arrow-repeat"></i>
                            </button>
                            <button class="btn btn-sm btn-outline-info btn-boleta" data-id="${order.id}">
                                <i class="bi bi-receipt"></i>
                            </button>
                        </div>
                    </td>
                `;
                ordersTableBody.appendChild(row);
            });

            // Inicializar filtros de pedidos
            initOrderFilters();

        } catch (error) {
            console.error('Error loading orders:', error);
            showToast('Error al cargar los pedidos', 'danger');
        }
    }

    // ========== FILTROS DE PEDIDOS MEJORADOS ==========
    function initOrderFilters() {
        const statusFilter = document.getElementById('ordersFilter');
        const userFilter = document.getElementById('ordersUserFilter');
        const dateFilter = document.getElementById('ordersDateFilter');

        if (statusFilter) {
            statusFilter.addEventListener('change', filterOrders);
        }
        if (userFilter) {
            userFilter.addEventListener('input', filterOrders);
        }
        if (dateFilter) {
            dateFilter.addEventListener('change', filterOrders);
        }
    }

    function filterOrders() {
        const statusFilter = document.getElementById('ordersFilter').value;
        const userFilter = document.getElementById('ordersUserFilter').value.toLowerCase();
        const dateFilter = document.getElementById('ordersDateFilter').value;

        const ordersTableBody = document.getElementById('orders-table-body');
        if (!ordersTableBody) return;

        const rows = ordersTableBody.getElementsByTagName('tr');

        for (let row of rows) {
            const status = row.cells[5].textContent.trim();
            const customerName = row.cells[1].textContent.toLowerCase();
            const date = row.cells[4].textContent.trim();

            const matchesStatus = !statusFilter || status === getStatusText(statusFilter);
            const matchesUser = !userFilter || customerName.includes(userFilter);
            const matchesDate = !dateFilter || date.includes(dateFilter);

            row.style.display = matchesStatus && matchesUser && matchesDate ? '' : 'none';
        }
    }

    // ========== MODAL PARA ACTUALIZAR ESTADO DE PEDIDO ==========
    function openUpdateOrderStatusModal(orderId, currentStatus) {
        // Guardar el orderId en el modal para usarlo luego
        const modal = document.getElementById('updateOrderStatusModal');
        modal.setAttribute('data-order-id', orderId);
        modal.setAttribute('data-current-status', currentStatus);

        // Mostrar el estado actual en el modal
        document.getElementById('currentOrderStatus').textContent = getStatusText(currentStatus);
        document.getElementById('currentOrderId').textContent = orderId;

        // Mostrar el modal
        const bootstrapModal = new bootstrap.Modal(modal);
        bootstrapModal.show();
    }

    // ========== ACTUALIZAR ESTADO DE PEDIDO ==========
    async function updateOrderStatus(orderId, newStatus) {
        try {
            await AdminAPI.updateOrderStatus(orderId, newStatus);
            await logActivity('cambió el estado del pedido', `#${orderId} a ${newStatus}`);
            showToast('Estado del pedido actualizado exitosamente', 'success');
            
            // Recargar los pedidos
            await renderOrders();
            
            // Cerrar el modal
            const modal = document.getElementById('updateOrderStatusModal');
            const bootstrapModal = bootstrap.Modal.getInstance(modal);
            bootstrapModal.hide();
            
        } catch (error) {
            console.error('Error updating order status:', error);
            showToast('Error al actualizar el estado del pedido', 'danger');
        }
    }

    // ========== FUNCIONES AUXILIARES ==========
    function formatDateTime(dateString) {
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

    function formatTimeAgo(dateString) {
        if (!dateString) return '';
        try {
            const date = new Date(dateString);
            const now = new Date();
            const diffMs = now - date;
            const diffMins = Math.floor(diffMs / 60000);
            const diffHours = Math.floor(diffMs / 3600000);
            const diffDays = Math.floor(diffMs / 86400000);

            if (diffMins < 1) return 'Hace un momento';
            if (diffMins < 60) return `Hace ${diffMins} min`;
            if (diffHours < 24) return `Hace ${diffHours} h`;
            if (diffDays === 1) return 'Ayer';
            if (diffDays < 7) return `Hace ${diffDays} días`;
            
            return formatDateTime(dateString);
        } catch (e) {
            return '';
        }
    }

    function getStatusText(status) {
        const statusMap = {
            'PENDING': 'Pendiente',
            'CONFIRMED': 'Confirmado',
            'PREPARING': 'Preparando',
            'READY': 'Listo',
            'DELIVERED': 'Entregado',
            'COMPLETED': 'Completado',
            'CANCELLED': 'Cancelado'
        };
        return statusMap[status] || status;
    }

    function getRoleText(role) {
        const roleMap = {
            'CLIENTE': 'Cliente',
            'ADMIN': 'Administrador',
            'CAJERO': 'Cajero',
            'CONTADOR': 'Contador'
        };
        return roleMap[role] || role;
    }

    function getRoleBadgeClass(role) {
        const badgeMap = {
            'CLIENTE': 'bg-info',
            'ADMIN': 'bg-warning',
            'CAJERO': 'bg-primary',
            'CONTADOR': 'bg-success'
        };
        return badgeMap[role] || 'bg-secondary';
    }

    function generateUserAvatar(user) {
        const firstName = user.firstName || '';
        const lastName = user.lastName || '';
        const initials = (firstName.charAt(0) + lastName.charAt(0)).toUpperCase() || 'U';
        
        const colors = [
            '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', 
            '#FFEAA7', '#DDA0DD', '#98D8C8', '#F7DC6F',
            '#F8B195', '#C06C84', '#6C5B7B', '#355C7D'
        ];
        
        const nameHash = (firstName + lastName).split('').reduce((a, b) => {
            a = ((a << 5) - a) + b.charCodeAt(0);
            return a & a;
        }, 0);
        
        const colorIndex = Math.abs(nameHash) % colors.length;
        const bgColor = colors[colorIndex];
        
        const svg = `
            <svg width="100" height="100" xmlns="http://www.w3.org/2000/svg">
                <rect width="100" height="100" fill="${bgColor}" rx="50"/>
                <text x="50" y="50" text-anchor="middle" dy="0.35em" 
                      fill="white" font-family="Arial, sans-serif" font-size="40" font-weight="bold">
                    ${initials}
                </text>
            </svg>
        `;
        
        return 'data:image/svg+xml;base64,' + btoa(svg);
    }

    // ========== MANEJO DE FORMULARIOS ==========

    // Modal de producto
    const productForm = document.getElementById('productForm');
    if (productForm) {
        productForm.addEventListener('submit', async function (ev) {
            ev.preventDefault();
            
            const id = document.getElementById('productId').value;
            const productData = {
                name: document.getElementById('productName').value.trim(),
                description: document.getElementById('productDesc').value.trim(),
                price: parseFloat(document.getElementById('productPrice').value) || 0,
                stockQuantity: parseInt(document.getElementById('productStock').value) || 0,
                imageUrl: document.getElementById('productImage').value.trim() || null,
                categoryId: parseInt(document.getElementById('productCategory').value) || 1,
                isAvailable: document.getElementById('productActive').checked
            };

            try {
                if (id) {
                    await AdminAPI.updateProduct(id, productData);
                    await logActivity('editó el producto', productData.name);
                    showToast('Producto actualizado exitosamente', 'success');
                } else {
                    await AdminAPI.createProduct(productData);
                    await logActivity('agregó un nuevo producto', productData.name);
                    showToast('Producto creado exitosamente', 'success');
                }
                
                await renderProducts();
                const modal = bootstrap.Modal.getInstance(document.getElementById('productModal'));
                if (modal) modal.hide();
                productForm.reset();
                
                // Actualizar dashboard para reflejar cambios
                await renderDashboard();
            } catch (error) {
                console.error('Error saving product:', error);
                showToast('Error al guardar el producto', 'danger');
            }
        });
    }

    // Formulario de usuario
    const userForm = document.getElementById('userForm');
    if (userForm) {
        userForm.addEventListener('submit', async function (ev) {
            ev.preventDefault();
            
            const id = document.getElementById('userId').value;
            const isEdit = !!id;

            try {
                const submitBtn = document.getElementById('userSaveBtn');
                const originalText = submitBtn.innerHTML;
                submitBtn.innerHTML = '<i class="bi bi-arrow-repeat spinner"></i> Guardando...';
                submitBtn.disabled = true;

                if (isEdit) {
                    const updateData = {
                        firstName: document.getElementById('userFirstName').value.trim(),
                        lastName: document.getElementById('userLastName').value.trim(),
                        email: document.getElementById('userEmail').value.trim(),
                        dni: document.getElementById('userDni').value.trim() || null,
                        phone: document.getElementById('userPhone').value.trim() || null,
                        role: document.getElementById('userRole').value,
                        isActive: document.getElementById('userActive').checked
                    };

                    const newUsername = document.getElementById('userUsername').value.trim();
                    const originalUsername = document.getElementById('userUsername').getAttribute('data-original-username');
                    if (newUsername && newUsername !== originalUsername) {
                        updateData.username = newUsername;
                    }

                    const password = document.getElementById('userPassword').value;
                    if (password) {
                        if (password.length < 6) {
                            showToast('La contraseña debe tener al menos 6 caracteres', 'danger');
                            return;
                        }
                        updateData.password = password;
                    }

                    await AdminAPI.updateUser(id, updateData);
                    await logActivity('editó el usuario', `${updateData.firstName} ${updateData.lastName}`);
                    showToast('Usuario actualizado exitosamente', 'success');
                    
                } else {
                    const createData = {
                        firstName: document.getElementById('userFirstName').value.trim(),
                        lastName: document.getElementById('userLastName').value.trim(),
                        username: document.getElementById('userUsername').value.trim(),
                        email: document.getElementById('userEmail').value.trim(),
                        dni: document.getElementById('userDni').value.trim() || null,
                        phone: document.getElementById('userPhone').value.trim() || null,
                        role: document.getElementById('userRole').value,
                        isActive: document.getElementById('userActive').checked,
                        password: document.getElementById('userPassword').value
                    };

                    if (!createData.firstName || !createData.lastName || !createData.username || !createData.email || !createData.password) {
                        showToast('Todos los campos obligatorios deben completarse', 'danger');
                        return;
                    }

                    if (createData.password.length < 6) {
                        showToast('La contraseña debe tener al menos 6 caracteres', 'danger');
                        return;
                    }

                    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                    if (!emailRegex.test(createData.email)) {
                        showToast('Por favor ingrese un correo electrónico válido', 'danger');
                        return;
                    }

                    await AdminAPI.createUser(createData);
                    await logActivity('agregó un nuevo usuario', `${createData.firstName} ${createData.lastName}`);
                    showToast('Usuario creado exitosamente', 'success');
                }
                
                await renderUsers();
                const modal = bootstrap.Modal.getInstance(document.getElementById('userModal'));
                if (modal) modal.hide();
                userForm.reset();
                document.getElementById('userId').value = '';
                
            } catch (error) {
                console.error('Error saving user:', error);
                showToast('Error al guardar el usuario: ' + (error.message || 'Error desconocido'), 'danger');
            } finally {
                const submitBtn = document.getElementById('userSaveBtn');
                if (submitBtn) {
                    submitBtn.innerHTML = 'Guardar Usuario';
                    submitBtn.disabled = false;
                }
            }
        });
    }

    // Botón para agregar nuevo usuario
    const addUserBtn = document.getElementById('addUserBtn');
    if (addUserBtn) {
        addUserBtn.addEventListener('click', function() {
            document.getElementById('userModalTitle').textContent = 'Nuevo Usuario';
            document.getElementById('userId').value = '';
            document.getElementById('userForm').reset();
            document.getElementById('userRole').value = 'CLIENTE';
            document.getElementById('userActive').checked = true;
        });
    }

    // Botón para agregar nuevo producto
    const openAddBtn = document.getElementById('openAddBtn');
    if (openAddBtn) {
        openAddBtn.addEventListener('click', async function() {
            document.getElementById('productModalTitle').textContent = 'Nuevo Producto';
            document.getElementById('productId').value = '';
            document.getElementById('productForm').reset();
            await loadCategoriesForForm();
        });
    }

    // Botón para crear cupón
    const createCouponBtn = document.getElementById('createCouponBtn');
    if (createCouponBtn) {
        createCouponBtn.addEventListener('click', function() {
            document.getElementById('couponForm').reset();
            const modal = new bootstrap.Modal(document.getElementById('couponModal'));
            modal.show();
        });
    }

    // Formulario de cupón
    const couponForm = document.getElementById('couponForm');
    if (couponForm) {
        couponForm.addEventListener('submit', async function(ev) {
            ev.preventDefault();
            
            const couponData = {
                code: document.getElementById('couponCode').value.trim(),
                discount: parseInt(document.getElementById('couponDiscount').value),
                expiry: document.getElementById('couponExpiry').value,
                isActive: document.getElementById('couponActive').checked
            };

            try {
                await AdminAPI.createCoupon(couponData);
                await logActivity('creó un nuevo cupón', couponData.code);
                showToast('Cupón creado exitosamente', 'success');
                await renderCoupons();
                const modal = bootstrap.Modal.getInstance(document.getElementById('couponModal'));
                if (modal) modal.hide();
            } catch (error) {
                console.error('Error creating coupon:', error);
                showToast('Error al crear el cupón', 'danger');
            }
        });
    }

    // Botón para limpiar actividad
    const clearActivityBtn = document.getElementById('clearActivityBtn');
    if (clearActivityBtn) {
        clearActivityBtn.addEventListener('click', async function() {
            try {
                activityLogs = [];
                localStorage.setItem('kizzez_activity_logs', JSON.stringify(activityLogs));
                await logActivity('limpió el registro de actividad');
                showToast('Registro de actividad limpiado', 'success');
                await renderActivityLog();
            } catch (error) {
                console.error('Error clearing activity:', error);
                showToast('Error al limpiar el registro', 'danger');
            }
        });
    }

    // Botón para actualizar datos
    const refreshDataBtn = document.getElementById('refreshDataBtn');
    if (refreshDataBtn) {
        refreshDataBtn.addEventListener('click', async function() {
            const currentSection = document.querySelector('.section.active');
            if (currentSection) {
                await showSection(currentSection.id);
                showToast('Datos actualizados', 'success');
            }
        });
    }

    // ========== MANEJO DE EVENTOS ==========
    document.addEventListener('click', async function (e) {
        // Botones de ver
        if (e.target.closest('.btn-view')) {
            const btn = e.target.closest('.btn-view');
            const id = btn.getAttribute('data-id');
            const type = btn.getAttribute('data-type');
            
            try {
                let content = '';
                let title = '';
                
                if (type === 'product') {
                    const product = await AdminAPI.getProductById(id);
                    title = `Detalle del Producto: ${product.name}`;
                    content = `
                        <div class="text-center">
                            <img src="${product.imageUrl || '/frontend/public/img/productos/producto01.png'}" style="width:100%;max-width:220px;border-radius:8px" alt="${product.name}">
                            <h5 class="mt-3">${product.name}</h5>
                            <p><strong>Descripción:</strong> ${product.description || 'Sin descripción'}</p>
                            <p><strong>Categoría:</strong> ${product.categoryName || 'Sin categoría'}</p>
                            <p><strong>Precio:</strong> S/ ${(product.price || 0).toFixed(2)}</p>
                            <p><strong>Stock:</strong> ${product.stockQuantity || 0} unidades</p>
                            <p><strong>Estado:</strong> ${product.isAvailable ? 'Activo' : 'Inactivo'}</p>
                        </div>
                    `;
                } else if (type === 'user') {
                    const user = await AdminAPI.getUserById(id);
                    title = `Detalle del Usuario: ${user.firstName} ${user.lastName}`;
                    
                    const avatarUrl = user.avatar || generateUserAvatar(user);
                    const avatarHtml = user.avatar ? 
                        `<img src="${avatarUrl}" class="user-avatar mb-3" alt="${user.firstName} ${user.lastName}">` :
                        `<div class="avatar-initials mb-3" style="width: 80px; height: 80px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 24px; font-weight: bold; color: white; margin: 0 auto;">
                            ${(user.firstName?.charAt(0) || '') + (user.lastName?.charAt(0) || '')}
                         </div>`;
                    
                    content = `
                        <div class="text-center">
                            ${avatarHtml}
                            <h5>${user.firstName} ${user.lastName}</h5>
                            <p><strong>Email:</strong> ${user.email}</p>
                            <p><strong>DNI:</strong> ${user.dni || 'No especificado'}</p>
                            <p><strong>Teléfono:</strong> ${user.phone || 'No especificado'}</p>
                            <p><strong>Rol:</strong> <span class="badge ${getRoleBadgeClass(user.role)}">${getRoleText(user.role)}</span></p>
                            <p><strong>Estado:</strong> ${user.isActive ? '<span class="badge bg-success">Activo</span>' : '<span class="badge bg-secondary">Inactivo</span>'}</p>
                            <p><strong>Fecha de registro:</strong> ${user.createdAt ? formatDateTime(user.createdAt) : 'No disponible'}</p>
                        </div>
                    `;
                } else if (type === 'order') {
                    const order = await AdminAPI.getOrderById(id);
                    title = `Detalle del Pedido: #${order.orderNumber}`;
                    const orderDateTime = formatDateTime(order.createdAt);
                    
                    let itemsHtml = '';
                    if (order.orderItems && order.orderItems.length > 0) {
                        itemsHtml = order.orderItems.map(item => 
                            `<li>${item.productName} x${item.quantity} - S/ ${(item.subtotal || 0).toFixed(2)}</li>`
                        ).join('');
                    } else {
                        itemsHtml = '<li>No hay items disponibles</li>';
                    }
                    
                    content = `
                        <div>
                            <h5>Pedido #${order.orderNumber}</h5>
                            <p><strong>Cliente:</strong> ${order.customerName || 'Cliente'}</p>
                            <p><strong>DNI:</strong> ${order.customerDni || 'No especificado'}</p>
                            <p><strong>Método de pago:</strong> ${order.paymentMethod || 'No especificado'}</p>
                            <p><strong>Total:</strong> S/ ${(order.totalAmount || 0).toFixed(2)}</p>
                            <p><strong>IGV:</strong> S/ ${(order.taxAmount || 0).toFixed(2)}</p>
                            <p><strong>Fecha:</strong> ${orderDateTime}</p>
                            <p><strong>Estado:</strong> <span class="badge status-${(order.status || 'PENDING').toLowerCase()}">${getStatusText(order.status)}</span></p>
                            <p><strong>Productos:</strong></p>
                            <ul>${itemsHtml}</ul>
                        </div>
                    `;
                }
                
                if (content) {
                    document.getElementById('viewModalTitle').textContent = title;
                    document.getElementById('viewModalBody').innerHTML = content;
                    const modal = new bootstrap.Modal(document.getElementById('viewModal'));
                    modal.show();
                }
            } catch (error) {
                console.error('Error loading details:', error);
                showToast('Error al cargar los detalles', 'danger');
            }
        }
        
        // Botones de editar usuario
        else if (e.target.closest('.btn-edit') && e.target.closest('.btn-edit').getAttribute('data-type') === 'user') {
            const btn = e.target.closest('.btn-edit');
            const id = btn.getAttribute('data-id');
            
            try {
                const user = await AdminAPI.getUserById(id);
                
                document.getElementById('userModalTitle').textContent = 'Editar Usuario';
                document.getElementById('userId').value = user.id;
                document.getElementById('userFirstName').value = user.firstName || '';
                document.getElementById('userLastName').value = user.lastName || '';
                document.getElementById('userUsername').value = user.username || '';
                document.getElementById('userUsername').setAttribute('data-original-username', user.username || '');
                document.getElementById('userDni').value = user.dni || '';
                document.getElementById('userEmail').value = user.email || '';
                document.getElementById('userPhone').value = user.phone || '';
                document.getElementById('userRole').value = user.role || 'CLIENTE';
                document.getElementById('userActive').checked = user.isActive !== false;
                
                const modal = new bootstrap.Modal(document.getElementById('userModal'));
                modal.show();
            } catch (error) {
                console.error('Error loading user for edit:', error);
                showToast('Error al cargar los datos del usuario', 'danger');
            }
        }
        
        // Botones de editar producto
        else if (e.target.closest('.btn-edit') && e.target.closest('.btn-edit').getAttribute('data-type') === 'product') {
            const btn = e.target.closest('.btn-edit');
            const id = btn.getAttribute('data-id');
            await loadProductForEdit(id);
        }
        
        // Botones de eliminar
        else if (e.target.closest('.btn-delete')) {
            const btn = e.target.closest('.btn-delete');
            const id = btn.getAttribute('data-id');
            const type = btn.getAttribute('data-type');
            
            let message = '';
            let itemName = '';
            
            if (type === 'product') {
                const product = products.find(p => p.id == id);
                if (product) {
                    message = `¿Está seguro de que desea eliminar el producto "${product.name}"?`;
                    itemName = product.name;
                }
            } else if (type === 'user') {
                const user = users.find(u => u.id == id);
                if (user) {
                    message = `¿Está seguro de que desea eliminar al usuario "${user.firstName} ${user.lastName}"?`;
                    itemName = `${user.firstName} ${user.lastName}`;
                }
            } else if (type === 'coupon') {
                const coupon = coupons.find(c => c.id == id);
                if (coupon) {
                    message = `¿Está seguro de que desea eliminar el cupón "${coupon.code}"?`;
                    itemName = coupon.code;
                }
            }
            
            if (message) {
                document.getElementById('deleteModalMessage').textContent = message;
                const deleteModal = new bootstrap.Modal(document.getElementById('deleteModal'));
                
                document.getElementById('confirmDeleteBtn').onclick = async function() {
                    try {
                        if (type === 'product') {
                            await AdminAPI.deleteProduct(id);
                            await logActivity('eliminó el producto', itemName);
                            showToast('Producto eliminado exitosamente', 'success');
                            await renderProducts();
                            await renderDashboard();
                        } else if (type === 'user') {
                            await AdminAPI.deleteUser(id);
                            await logActivity('eliminó el usuario', itemName);
                            showToast('Usuario eliminado exitosamente', 'success');
                            await renderUsers();
                            await renderDashboard();
                        } else if (type === 'coupon') {
                            await AdminAPI.deleteCoupon(id);
                            await logActivity('eliminó el cupón', itemName);
                            showToast('Cupón eliminado exitosamente', 'success');
                            await renderCoupons();
                        }
                        deleteModal.hide();
                    } catch (error) {
                        console.error('Error deleting:', error);
                        showToast('Error al eliminar', 'danger');
                    }
                };
                
                deleteModal.show();
            }
        }
        
        // Botón para ver historial de compras
        else if (e.target.closest('.btn-purchase-history')) {
            const btn = e.target.closest('.btn-purchase-history');
            const userId = btn.getAttribute('data-id');
            await openPurchaseHistoryModal(userId);
        }
        
        // Botón para descargar boleta
        else if (e.target.closest('.btn-boleta')) {
            const btn = e.target.closest('.btn-boleta');
            const orderId = btn.getAttribute('data-id');
            
            try {
                await AdminAPI.downloadBoleta(orderId);
                await logActivity('descargó la boleta del pedido', `#${orderId}`);
                showToast('Boleta descargada exitosamente', 'success');
            } catch (error) {
                console.error('Error downloading boleta:', error);
                showToast('Error al descargar la boleta', 'danger');
            }
        }
        
        // Botón para cambiar estado de pedido (MODAL)
        else if (e.target.closest('.btn-edit-status-modal')) {
            const btn = e.target.closest('.btn-edit-status-modal');
            const orderId = btn.getAttribute('data-id');
            const currentStatus = btn.getAttribute('data-status');
            
            openUpdateOrderStatusModal(orderId, currentStatus);
        }
    });

    // Event listeners para los botones de estado en el modal
    document.addEventListener('click', function(e) {
        if (e.target.closest('.btn-status-pending')) {
            const modal = document.getElementById('updateOrderStatusModal');
            const orderId = modal.getAttribute('data-order-id');
            updateOrderStatus(orderId, 'PENDING');
        }
        
        if (e.target.closest('.btn-status-completed')) {
            const modal = document.getElementById('updateOrderStatusModal');
            const orderId = modal.getAttribute('data-order-id');
            updateOrderStatus(orderId, 'COMPLETED');
        }
    });

    // Función para abrir historial de compras
    async function openPurchaseHistoryModal(userId) {
        try {
            const user = await AdminAPI.getUserById(userId);
            if (!user) {
                showToast('Usuario no encontrado', 'danger');
                return;
            }

            const userOrders = await AdminAPI.getOrdersByUserId(userId);
            
            const modalTitle = document.getElementById('userPurchaseHistoryModalTitle');
            modalTitle.textContent = `Boletas de Compra - ${user.firstName} ${user.lastName}`;

            const modalContent = document.getElementById('userPurchaseHistoryContent');
            modalContent.innerHTML = '';

            if (!userOrders || userOrders.length === 0) {
                modalContent.innerHTML = `
                    <div class="text-center text-muted py-4">
                        <i class="bi bi-receipt display-4 d-block mb-2"></i>
                        <h5>No hay boletas registradas</h5>
                        <p>El usuario no tiene compras registradas en el sistema.</p>
                    </div>
                `;
            } else {
                let historyHTML = `
                    <div class="d-flex justify-content-between align-items-center mb-4">
                        <div>
                            <h6>Resumen de Compras</h6>
                            <p class="mb-0"><strong>Total de compras:</strong> ${userOrders.length}</p>
                            <p class="mb-0"><strong>Total gastado:</strong> S/ ${userOrders.reduce((sum, order) => sum + (order.totalAmount || 0), 0).toFixed(2)}</p>
                        </div>
                    </div>
                    <hr>
                    <div class="row g-3">
                `;

                userOrders.forEach(order => {
                    const orderDate = formatDateTime(order.createdAt);
                    const statusText = getStatusText(order.status);
                    const statusClass = (order.status || 'PENDING').toLowerCase();
                    
                    historyHTML += `
                        <div class="col-12">
                            <div class="card">
                                <div class="card-body">
                                    <div class="row align-items-center">
                                        <div class="col-md-8">
                                            <h6 class="card-title">Pedido #${order.orderNumber || order.id}</h6>
                                            <p class="card-text mb-1">
                                                <strong>Fecha:</strong> ${orderDate}<br>
                                                <strong>Total:</strong> S/ ${(order.totalAmount || 0).toFixed(2)}<br>
                                                <strong>Método de pago:</strong> ${order.paymentMethod || 'No especificado'}<br>
                                                <strong>Estado:</strong> <span class="badge status-${statusClass}">${statusText}</span>
                                            </p>
                                        </div>
                                        <div class="col-md-4 text-end">
                                            <button class="btn btn-outline-primary btn-download-receipt" data-order-id="${order.id}">
                                                <i class="bi bi-download me-1"></i> Descargar PDF
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    `;
                });

                historyHTML += `</div>`;
                modalContent.innerHTML = historyHTML;

                // Agregar event listeners a los botones de descarga
                modalContent.querySelectorAll('.btn-download-receipt').forEach(btn => {
                    btn.addEventListener('click', async function() {
                        const orderId = this.getAttribute('data-order-id');
                        await downloadReceipt(orderId);
                    });
                });
            }

            const modal = new bootstrap.Modal(document.getElementById('userPurchaseHistoryModal'));
            modal.show();

        } catch (error) {
            console.error('Error loading purchase history:', error);
            showToast('Error al cargar el historial de compras', 'danger');
        }
    }

    // Función para descargar boleta
    async function downloadReceipt(orderId) {
        try {
            await AdminAPI.downloadBoleta(orderId);
            await logActivity('descargó la boleta del pedido', `#${orderId}`);
            showToast('Boleta descargada exitosamente', 'success');
        } catch (error) {
            console.error('Error downloading receipt:', error);
            showToast('Error al descargar la boleta', 'danger');
        }
    }

    // ========== FUNCIONES EXISTENTES MANTENIDAS ==========
    async function renderUsers() {
        try {
            users = await AdminAPI.getUsers();
            const registeredUsersTableBody = document.getElementById('registered-users-table-body');
            const adminUsersTableBody = document.getElementById('admin-users-table-body');
            
            if (!registeredUsersTableBody || !adminUsersTableBody) return;
            
            // Separar usuarios por tipo
            const registeredUsers = users.filter(user => user.role === 'CLIENTE');
            const adminUsers = users.filter(user => user.role !== 'CLIENTE');
            
            // Limpiar tablas
            registeredUsersTableBody.innerHTML = '';
            adminUsersTableBody.innerHTML = '';
            
            // Renderizar usuarios registrados (Clientes)
            registeredUsers.forEach(user => {
                const tr = document.createElement('tr');
                const avatarUrl = user.avatar || generateUserAvatar(user);
                
                tr.innerHTML = `
                    <td>
                        <img src="${avatarUrl}" 
                            class="user-avatar" 
                            alt="${user.firstName} ${user.lastName}"
                            onerror="this.src='/frontend/public/img/usuarios/usuario-default.jpg'">
                    </td>
                    <td>${user.firstName || ''}</td>
                    <td>${user.lastName || ''}</td>
                    <td>${user.dni || '-'}</td>
                    <td>${user.email || ''}</td>
                    <td><span class="badge ${getRoleBadgeClass(user.role)}">${getRoleText(user.role)}</span></td>
                    <td>${user.isActive ? '<span class="badge bg-success">Activo</span>' : '<span class="badge bg-secondary">Inactivo</span>'}</td>
                    <td>
                        <button class="btn btn-sm btn-outline-info btn-purchase-history" data-id="${user.id}" title="Ver historial de compras">
                            <i class="bi bi-receipt me-1"></i> Ver Boletas
                        </button>
                    </td>
                    <td>
                        <div class="action-buttons">
                            <button class="btn btn-sm btn-outline-secondary btn-view" data-id="${user.id}" data-type="user" title="Ver detalles">
                                <i class="bi bi-eye"></i>
                            </button>
                            <button class="btn btn-sm btn-outline-warning btn-edit" data-id="${user.id}" data-type="user" title="Editar usuario">
                                <i class="bi bi-pencil"></i>
                            </button>
                            <button class="btn btn-sm btn-outline-danger btn-delete" data-id="${user.id}" data-type="user" title="Eliminar usuario">
                                <i class="bi bi-trash"></i>
                            </button>
                        </div>
                    </td>
                `;
                registeredUsersTableBody.appendChild(tr);
            });
            
            // Renderizar personal administrativo
            adminUsers.forEach(user => {
                const tr = document.createElement('tr');
                const avatarUrl = user.avatar || generateUserAvatar(user);
                
                tr.innerHTML = `
                    <td>
                        <img src="${avatarUrl}" 
                            class="user-avatar" 
                            alt="${user.firstName} ${user.lastName}"
                            onerror="this.src='/frontend/public/img/usuarios/usuario-default.jpg'">
                    </td>
                    <td>${user.firstName || ''}</td>
                    <td>${user.lastName || ''}</td>
                    <td>${user.dni || '-'}</td>
                    <td>${user.email || ''}</td>
                    <td><span class="badge ${getRoleBadgeClass(user.role)}">${getRoleText(user.role)}</span></td>
                    <td>${user.isActive ? '<span class="badge bg-success">Activo</span>' : '<span class="badge bg-secondary">Inactivo</span>'}</td>
                    <td>
                        <div class="action-buttons">
                            <button class="btn btn-sm btn-outline-secondary btn-view" data-id="${user.id}" data-type="user" title="Ver detalles">
                                <i class="bi bi-eye"></i>
                            </button>
                            <button class="btn btn-sm btn-outline-warning btn-edit" data-id="${user.id}" data-type="user" title="Editar usuario">
                                <i class="bi bi-pencil"></i>
                            </button>
                            <button class="btn btn-sm btn-outline-danger btn-delete" data-id="${user.id}" data-type="user" title="Eliminar usuario">
                                <i class="bi bi-trash"></i>
                            </button>
                        </div>
                    </td>
                `;
                adminUsersTableBody.appendChild(tr);
            });
            
        } catch (error) {
            console.error('Error loading users:', error);
            showToast('Error al cargar los usuarios', 'danger');
        }
    }

    async function renderCoupons() {
        try {
            coupons = await AdminAPI.getCoupons();
            const couponsBody = document.getElementById('couponsBody');
            if (!couponsBody) return;
            
            couponsBody.innerHTML = '';
            
            coupons.forEach(coupon => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${coupon.code}</td>
                    <td>${coupon.discount}%</td>
                    <td>${new Date(coupon.expiry).toLocaleDateString()}</td>
                    <td>${coupon.isActive ? '<span class="badge bg-success">Activo</span>' : '<span class="badge bg-secondary">Inactivo</span>'}</td>
                    <td>
                        <div class="action-buttons">
                            <button class="btn btn-sm btn-outline-warning btn-edit" data-id="${coupon.id}" data-type="coupon">
                                <i class="bi bi-pencil"></i>
                            </button>
                            <button class="btn btn-sm btn-outline-danger btn-delete" data-id="${coupon.id}" data-type="coupon">
                                <i class="bi bi-trash"></i>
                            </button>
                        </div>
                    </td>
                `;
                couponsBody.appendChild(tr);
            });
        } catch (error) {
            console.error('Error loading coupons:', error);
            showToast('Error al cargar los cupones', 'danger');
        }
    }

    async function renderActivityLog() {
        try {
            const activityLog = document.getElementById('activityLog');
            if (!activityLog) return;
            
            activityLog.innerHTML = '';
            
            if (!activityLogs || activityLogs.length === 0) {
                activityLog.innerHTML = '<div class="text-center text-muted py-4">No hay actividades registradas</div>';
                return;
            }
            
            activityLogs.forEach(activity => {
                const activityItem = document.createElement('div');
                activityItem.className = 'activity-item mb-3 p-3 rounded';
                activityItem.innerHTML = `
                    <div class="d-flex align-items-start">
                        <i class="bi bi-clock-history text-primary me-2 flex-shrink-0 mt-1"></i>
                        <div class="flex-grow-1">
                            <div class="d-flex justify-content-between align-items-start">
                                <strong class="text-dark">${activity.userName || 'Administrador'}</strong>
                                <small class="text-muted">${formatDateTime(activity.timestamp)}</small>
                            </div>
                            <span class="text-dark">${activity.action}</span>
                            ${activity.details ? `<br><small class="text-muted">${activity.details}</small>` : ''}
                        </div>
                    </div>
                `;
                activityLog.appendChild(activityItem);
            });
        } catch (error) {
            console.error('Error loading activity logs:', error);
            showToast('Error al cargar el registro de actividad', 'danger');
        }
    }

    // Inicializar categorías al cargar la página
    loadCategoriesForForm();

    // Registrar actividad inicial del admin
    setTimeout(() => {
        logActivity('inició sesión en el panel de administración');
    }, 1000);
});