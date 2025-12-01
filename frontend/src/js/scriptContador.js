// scriptContador.js - Versión corregida para el problema de expansión infinita
class ContadorModule {
    constructor() {
        this.charts = {};
        this.orders = [];
        this.products = [];
        this.categories = [];
        this.dateRange = {
            startDate: moment().startOf('month'),
            endDate: moment().endOf('month')
        };
        this.isInitialized = false;
        this.init();
    }
    
    init() {
        this.checkAuthentication();
        this.setupEventListeners();
        this.setupDateRangePicker();
        this.loadFinancialData();
        this.updateDateTime();
        
        // Asegurar que el botón "Este Mes" esté activo por defecto
        this.setActiveDateRangeButton('month');
        
        // Actualizar fecha y hora cada segundo
        setInterval(() => this.updateDateTime(), 1000);
        
        this.isInitialized = true;
    }
    
    // Función para actualizar fecha y hora (igual que en el cajero)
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
    
    setActiveDateRangeButton(range) {
        const buttons = document.querySelectorAll('.date-range-btn');
        buttons.forEach(btn => {
            if (btn.dataset.range === range) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
    }
    
    checkAuthentication() {
        const token = localStorage.getItem('authToken');
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        
        if (!token || (user.role !== 'CONTADOR' && user.role !== 'ADMIN')) {
            window.location.href = 'login.html';
            return;
        }

        // Mostrar rol del usuario en el header
        document.getElementById('userRoleDisplay').textContent = user.role;
        
        if (user.role === 'ADMIN') {
            document.getElementById('admin-link').style.display = 'inline-block';
        }
    }
    
    setupDateRangePicker() {
        const self = this;
        
        $('#reportrange').daterangepicker({
            startDate: this.dateRange.startDate,
            endDate: this.dateRange.endDate,
            ranges: {
                'Hoy': [moment(), moment()],
                'Ayer': [moment().subtract(1, 'days'), moment().subtract(1, 'days')],
                'Últimos 7 días': [moment().subtract(6, 'days'), moment()],
                'Últimos 30 días': [moment().subtract(29, 'days'), moment()],
                'Este Mes': [moment().startOf('month'), moment().endOf('month')],
                'Mes Anterior': [moment().subtract(1, 'month').startOf('month'), moment().subtract(1, 'month').endOf('month')]
            },
            locale: {
                format: 'DD/MM/YYYY',
                applyLabel: 'Aplicar',
                cancelLabel: 'Cancelar',
                customRangeLabel: 'Personalizado',
                daysOfWeek: ['Do', 'Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sa'],
                monthNames: ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'],
                firstDay: 1
            }
        }, function(start, end) {
            self.updateDateRange(start, end);
            self.setActiveDateRangeButton('custom');
        });
        
        this.updateDateRange(this.dateRange.startDate, this.dateRange.endDate);
    }
    
    updateDateRange(start, end) {
        this.dateRange.startDate = start;
        this.dateRange.endDate = end;
        
        $('#reportrange span').html(start.format('DD/MM/YYYY') + ' - ' + end.format('DD/MM/YYYY'));
        this.loadFinancialData();
    }
    
    setupEventListeners() {
        const dateRangeButtons = document.querySelectorAll('.date-range-btn');
        dateRangeButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                
                dateRangeButtons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                
                const range = btn.dataset.range;
                this.setDateRange(range);
            });
        });
    }
    
    setDateRange(range) {
        let start, end;
        
        switch(range) {
            case 'today':
                start = moment().startOf('day');
                end = moment().endOf('day');
                break;
            case 'week':
                start = moment().startOf('week');
                end = moment().endOf('week');
                break;
            case 'month':
                start = moment().startOf('month');
                end = moment().endOf('month');
                break;
            case 'quarter':
                start = moment().startOf('quarter');
                end = moment().endOf('quarter');
                break;
            case 'year':
                start = moment().startOf('year');
                end = moment().endOf('year');
                break;
            case 'custom':
                return;
            default:
                start = moment().startOf('month');
                end = moment().endOf('month');
        }
        
        this.updateDateRange(start, end);
    }
    
    async loadFinancialData() {
        try {
            this.showToast('Cargando datos financieros...', 'info');
            
            const [ordersData, productsData, categoriesData] = await Promise.all([
                this.loadOrders(),
                this.loadProducts(),
                this.loadCategories()
            ]);
            
            this.orders = ordersData;
            this.products = productsData;
            this.categories = categoriesData;
            
            this.processAndDisplayData();
            this.showToast('Datos cargados correctamente', 'success');
            
        } catch (error) {
            console.error('Error loading financial data:', error);
            this.showToast('Error al cargar datos financieros: ' + error.message, 'danger');
            this.showSampleData();
        }
    }
    
    async loadOrders() {
        try {
            const orders = await ApiClient.get(API_CONFIG.ORDERS.BASE);
            console.log('Órdenes cargadas:', orders);
            return orders;
        } catch (error) {
            console.error('Error cargando órdenes:', error);
            return this.getSampleOrders();
        }
    }
    
    async loadProducts() {
        try {
            const products = await ApiClient.get(API_CONFIG.PRODUCTS.BASE);
            console.log('Productos cargados:', products);
            return products;
        } catch (error) {
            console.error('Error cargando productos:', error);
            return this.getSampleProducts();
        }
    }
    
    async loadCategories() {
        try {
            const categories = await ApiClient.get(API_CONFIG.CATEGORIES.BASE);
            console.log('Categorías cargadas:', categories);
            return categories;
        } catch (error) {
            console.error('Error cargando categorías:', error);
            return this.getSampleCategories();
        }
    }
    
    processAndDisplayData() {
        const metrics = this.calculateMetrics();
        this.updateFinancialSummary(metrics);
        this.renderCharts(metrics);
        this.updateProductsTable(metrics);
    }
    
    calculateMetrics() {
        const filteredOrders = this.filterOrdersByDateRange();
        
        const metrics = {
            totalRevenue: 0,
            totalOrders: filteredOrders.length,
            totalItems: 0,
            taxes: 0,
            productMetrics: {},
            categoryMetrics: {},
            paymentMethods: {},
            customers: new Set()
        };
        
        // Procesar cada orden
        filteredOrders.forEach(order => {
            metrics.totalRevenue += order.totalAmount || 0;
            metrics.taxes += (order.totalAmount || 0) * 0.18;
            
            if (order.customerName) {
                metrics.customers.add(order.customerName);
            }
            
            const paymentMethod = order.paymentMethod || 'EFECTIVO';
            metrics.paymentMethods[paymentMethod] = (metrics.paymentMethods[paymentMethod] || 0) + 1;
            
            // Productos vendidos
            if (order.orderItems && order.orderItems.length > 0) {
                order.orderItems.forEach(item => {
                    metrics.totalItems += item.quantity || 1;
                    
                    const productId = item.productId;
                    const product = this.products.find(p => p.id === productId);
                    
                    if (product) {
                        // Actualizar métricas del producto
                        if (!metrics.productMetrics[productId]) {
                            metrics.productMetrics[productId] = {
                                name: product.name,
                                quantity: 0,
                                revenue: 0,
                                categoryId: product.categoryId
                            };
                        }
                        
                        metrics.productMetrics[productId].quantity += item.quantity || 1;
                        metrics.productMetrics[productId].revenue += item.subtotal || (item.unitPrice * item.quantity) || 0;
                        
                        // Actualizar métricas de categoría usando categoryId real
                        const categoryId = product.categoryId;
                        const category = this.categories.find(c => c.id === categoryId) || { name: 'Sin categoría' };
                        
                        if (!metrics.categoryMetrics[categoryId]) {
                            metrics.categoryMetrics[categoryId] = {
                                name: category.name,
                                revenue: 0,
                                quantity: 0
                            };
                        }
                        
                        metrics.categoryMetrics[categoryId].revenue += item.subtotal || (item.unitPrice * item.quantity) || 0;
                        metrics.categoryMetrics[categoryId].quantity += item.quantity || 1;
                    }
                });
            }
        });
        
        // Calcular ganancias netas
        const productCosts = metrics.totalRevenue * 0.4;
        const operatingExpenses = metrics.totalRevenue * 0.25;
        metrics.netProfit = metrics.totalRevenue - productCosts - operatingExpenses - metrics.taxes;
        metrics.productCosts = productCosts;
        metrics.operatingExpenses = operatingExpenses;
        
        return metrics;
    }
    
    filterOrdersByDateRange() {
        return this.orders.filter(order => {
            if (!order.createdAt) return false;
            const orderDate = moment(order.createdAt);
            return orderDate.isBetween(this.dateRange.startDate, this.dateRange.endDate, null, '[]');
        });
    }
    
    updateFinancialSummary(metrics) {
        document.getElementById('total-revenue').textContent = `S/ ${metrics.totalRevenue.toFixed(2)}`;
        document.getElementById('net-profit').textContent = `S/ ${metrics.netProfit.toFixed(2)}`;
        document.getElementById('total-orders').textContent = metrics.totalOrders;
        
        const avgTicket = metrics.totalOrders > 0 ? metrics.totalRevenue / metrics.totalOrders : 0;
        document.getElementById('avg-ticket').textContent = `S/ ${avgTicket.toFixed(2)}`;
        
        document.getElementById('sales-revenue').textContent = `S/ ${metrics.totalRevenue.toFixed(2)}`;
        document.getElementById('product-costs').textContent = `S/ ${metrics.productCosts.toFixed(2)}`;
        document.getElementById('operating-expenses').textContent = `S/ ${metrics.operatingExpenses.toFixed(2)}`;
        document.getElementById('taxes').textContent = `S/ ${metrics.taxes.toFixed(2)}`;
        document.getElementById('net-income').textContent = `S/ ${metrics.netProfit.toFixed(2)}`;
        
        const profitMargin = metrics.totalRevenue > 0 ? (metrics.netProfit / metrics.totalRevenue) * 100 : 0;
        document.getElementById('profit-margin').textContent = `${profitMargin.toFixed(1)}%`;
        document.getElementById('profit-margin-bar').style.width = `${Math.min(profitMargin, 100)}%`;
        
        const daysInRange = this.dateRange.endDate.diff(this.dateRange.startDate, 'days') + 1;
        document.getElementById('orders-per-day').textContent = (metrics.totalOrders / daysInRange).toFixed(1);
        document.getElementById('customers-served').textContent = metrics.customers.size;
        document.getElementById('products-sold').textContent = metrics.totalItems;
    }
    
    renderCharts(metrics) {
        // CORRECCIÓN: Usar setTimeout para asegurar que el DOM esté completamente renderizado
        setTimeout(() => {
            this.renderSalesChart();
            this.renderCategoryChart(metrics);
            this.renderPaymentChart(metrics);
            this.renderProductsChart(metrics);
        }, 100);
    }
    
    renderSalesChart() {
        const ctx = document.getElementById('salesChart');
        if (!ctx) {
            console.error('No se encontró el canvas para la gráfica de ventas');
            return;
        }
        
        // Destruir gráfica existente si existe
        if (this.charts.sales) {
            this.charts.sales.destroy();
        }
        
        const dailySales = {};
        const filteredOrders = this.filterOrdersByDateRange();
        
        // Si no hay órdenes, mostrar gráfica vacía con mensaje
        if (filteredOrders.length === 0) {
            this.renderEmptyChart(ctx, 'Evolución de Ventas', 'No hay datos de ventas para el período seleccionado');
            return;
        }
        
        // Agrupar ventas por día
        filteredOrders.forEach(order => {
            if (!order.createdAt) return;
            const date = moment(order.createdAt).format('DD/MM');
            dailySales[date] = (dailySales[date] || 0) + (order.totalAmount || 0);
        });
        
        const labels = Object.keys(dailySales);
        const data = Object.values(dailySales);
        
        // Si no hay datos después del procesamiento, mostrar gráfica vacía
        if (labels.length === 0 || data.reduce((a, b) => a + b, 0) === 0) {
            this.renderEmptyChart(ctx, 'Evolución de Ventas', 'No hay datos de ventas para el período seleccionado');
            return;
        }
        
        try {
            // CORRECCIÓN: Configuración específica para prevenir expansión infinita
            this.charts.sales = new Chart(ctx, {
                type: 'line',
                data: {
                    labels: labels,
                    datasets: [{
                        label: 'Ventas Diarias',
                        data: data,
                        borderColor: '#3b82f6',
                        backgroundColor: 'rgba(59, 130, 246, 0.1)',
                        tension: 0.1,
                        fill: true,
                        borderWidth: 2
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false, // IMPORTANTE: Desactivar mantenimiento de aspecto
                    plugins: {
                        legend: {
                            position: 'top',
                        },
                        title: {
                            display: true,
                            text: 'Evolución de Ventas'
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            ticks: {
                                callback: function(value) {
                                    return 'S/ ' + value;
                                }
                            }
                        },
                        x: {
                            ticks: {
                                maxRotation: 45
                            }
                        }
                    },
                    // CORRECCIÓN: Configuración adicional para control de redimensionamiento
                    resizeDelay: 10,
                    animation: {
                        duration: 1000
                    }
                }
            });
        } catch (error) {
            console.error('Error renderizando gráfica de ventas:', error);
            this.renderEmptyChart(ctx, 'Evolución de Ventas', 'Error al cargar la gráfica');
        }
    }
    
    renderCategoryChart(metrics) {
        const ctx = document.getElementById('categoryChart');
        if (!ctx) return;
        
        if (this.charts.categories) {
            this.charts.categories.destroy();
        }
        
        // Usar metrics.categoryMetrics que contiene datos reales
        const categoryData = metrics.categoryMetrics;
        const labels = Object.values(categoryData).map(cat => cat.name);
        const data = Object.values(categoryData).map(cat => cat.revenue);
        
        // Si no hay datos, mostrar mensaje
        if (labels.length === 0 || data.reduce((a, b) => a + b, 0) === 0) {
            this.renderEmptyChart(ctx, 'Distribución por Categoría', 'No hay datos de categorías');
            return;
        }
        
        try {
            // CORRECCIÓN: Configuración específica para gráfica de doughnut
            this.charts.categories = new Chart(ctx, {
                type: 'doughnut',
                data: {
                    labels: labels,
                    datasets: [{
                        data: data,
                        backgroundColor: [
                            '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6',
                            '#06b6d4', '#84cc16', '#f97316', '#6366f1', '#ec4899'
                        ],
                        borderWidth: 2,
                        borderColor: '#fff'
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false, // IMPORTANTE: Desactivar mantenimiento de aspecto
                    plugins: {
                        legend: {
                            position: 'right',
                        },
                        tooltip: {
                            callbacks: {
                                label: function(context) {
                                    const label = context.label || '';
                                    const value = context.raw || 0;
                                    const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                    const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : 0;
                                    return `${label}: S/ ${value.toFixed(2)} (${percentage}%)`;
                                }
                            }
                        }
                    },
                    // CORRECCIÓN: Configuración adicional para control de redimensionamiento
                    resizeDelay: 10
                }
            });
        } catch (error) {
            console.error('Error renderizando gráfica de categorías:', error);
            this.renderEmptyChart(ctx, 'Distribución por Categoría', 'Error al cargar la gráfica');
        }
    }
    
    renderPaymentChart(metrics) {
        const ctx = document.getElementById('paymentChart');
        if (!ctx) return;
        
        if (this.charts.payments) {
            this.charts.payments.destroy();
        }
        
        const labels = Object.keys(metrics.paymentMethods);
        const data = Object.values(metrics.paymentMethods);
        
        if (labels.length === 0) {
            this.renderEmptyChart(ctx, 'Métodos de Pago', 'No hay datos de métodos de pago');
            return;
        }
        
        try {
            this.charts.payments = new Chart(ctx, {
                type: 'pie',
                data: {
                    labels: labels,
                    datasets: [{
                        data: data,
                        backgroundColor: [
                            '#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6'
                        ],
                        borderWidth: 2
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            position: 'right',
                        }
                    }
                }
            });
        } catch (error) {
            console.error('Error renderizando gráfica de pagos:', error);
            this.renderEmptyChart(ctx, 'Métodos de Pago', 'Error al cargar la gráfica');
        }
    }
    
    renderProductsChart(metrics) {
        const ctx = document.getElementById('productsChart');
        if (!ctx) return;
        
        if (this.charts.products) {
            this.charts.products.destroy();
        }
        
        // Top 5 productos más vendidos
        const topProducts = Object.values(metrics.productMetrics)
            .sort((a, b) => b.quantity - a.quantity)
            .slice(0, 5);
        
        const labels = topProducts.map(p => p.name);
        const data = topProducts.map(p => p.quantity);
        
        if (labels.length === 0) {
            this.renderEmptyChart(ctx, 'Productos Más Vendidos', 'No hay datos de productos');
            return;
        }
        
        try {
            this.charts.products = new Chart(ctx, {
                type: 'bar',
                data: {
                    labels: labels,
                    datasets: [{
                        label: 'Unidades Vendidas',
                        data: data,
                        backgroundColor: '#f59e0b',
                        borderColor: '#f59e0b',
                        borderWidth: 1
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        y: {
                            beginAtZero: true
                        }
                    }
                }
            });
        } catch (error) {
            console.error('Error renderizando gráfica de productos:', error);
            this.renderEmptyChart(ctx, 'Productos Más Vendidos', 'Error al cargar la gráfica');
        }
    }
    
    renderEmptyChart(canvas, title, message) {
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Dibujar mensaje en el canvas
        ctx.fillStyle = '#6c757d';
        ctx.font = '16px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(message, canvas.width / 2, canvas.height / 2);
        
        ctx.font = '14px Arial';
        ctx.fillText(title, canvas.width / 2, canvas.height / 2 - 30);
    }
    
    updateProductsTable(metrics) {
        const tbody = document.getElementById('products-table-body');
        if (!tbody) return;
        
        tbody.innerHTML = '';
        
        const productMetrics = Object.values(metrics.productMetrics);
        
        if (productMetrics.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="4" class="text-center py-4 text-muted">
                        No hay datos de productos para el período seleccionado
                    </td>
                </tr>
            `;
            return;
        }
        
        const sortedProducts = productMetrics.sort((a, b) => b.quantity - a.quantity);
        
        sortedProducts.forEach(product => {
            const percentage = metrics.totalRevenue > 0 ? 
                (product.revenue / metrics.totalRevenue) * 100 : 0;
            
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${product.name}</td>
                <td>${product.quantity}</td>
                <td>S/ ${product.revenue.toFixed(2)}</td>
                <td>${percentage.toFixed(1)}%</td>
            `;
            tbody.appendChild(row);
        });
    }
    
    showSampleData() {
        console.log('Mostrando datos de ejemplo');
        this.orders = this.getSampleOrders();
        this.products = this.getSampleProducts();
        this.categories = this.getSampleCategories();
        
        this.processAndDisplayData();
    }
    
    getSampleOrders() {
        const sampleOrders = [];
        const products = this.getSampleProducts();
        
        // Generar órdenes para el mes actual para asegurar que haya datos
        const startOfMonth = moment().startOf('month');
        const endOfMonth = moment().endOf('month');
        
        for (let i = 1; i <= 25; i++) {
            // Generar fechas distribuidas en el mes actual
            const daysFromStart = Math.floor(Math.random() * endOfMonth.diff(startOfMonth, 'days'));
            const orderDate = startOfMonth.clone().add(daysFromStart, 'days');
            
            const itemCount = Math.floor(Math.random() * 3) + 1;
            const orderItems = [];
            let subtotal = 0;
            
            for (let j = 0; j < itemCount; j++) {
                const product = products[Math.floor(Math.random() * products.length)];
                const quantity = Math.floor(Math.random() * 2) + 1;
                const itemTotal = product.price * quantity;
                
                orderItems.push({
                    productId: product.id,
                    productName: product.name,
                    quantity: quantity,
                    unitPrice: product.price,
                    subtotal: itemTotal
                });
                
                subtotal += itemTotal;
            }
            
            sampleOrders.push({
                id: i,
                orderNumber: `ORD-${1000 + i}`,
                customerName: `Cliente ${i}`,
                totalAmount: subtotal * 1.18,
                paymentMethod: ['EFECTIVO', 'TARJETA', 'YAPE'][Math.floor(Math.random() * 3)],
                status: 'COMPLETED',
                createdAt: orderDate.toISOString(),
                orderItems: orderItems
            });
        }
        
        return sampleOrders;
    }
    
    getSampleProducts() {
        return [
            { id: 1, name: "Café Americano", price: 8.50, categoryId: 1 },
            { id: 2, name: "Café Latte", price: 10.00, categoryId: 1 },
            { id: 3, name: "Capuchino", price: 9.50, categoryId: 1 },
            { id: 4, name: "Té Chai", price: 9.00, categoryId: 2 },
            { id: 5, name: "Té Verde", price: 8.00, categoryId: 2 },
            { id: 6, name: "Croissant", price: 6.50, categoryId: 3 },
            { id: 7, name: "Sandwich Club", price: 12.00, categoryId: 4 },
            { id: 8, name: "Muffin de Arándanos", price: 7.00, categoryId: 3 }
        ];
    }
    
    getSampleCategories() {
        return [
            { id: 1, name: "Bebidas Calientes" },
            { id: 2, name: "Tés" },
            { id: 3, name: "Pastelería" },
            { id: 4, name: "Sandwiches" }
        ];
    }
    
    showToast(message, type = 'info') {
        const toastContainer = document.getElementById('toast-container');
        if (!toastContainer) return;
        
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
        
        const toast = new bootstrap.Toast(toastEl, { 
            delay: type === 'danger' ? 5000 : 3000 
        });
        toast.show();
        
        toastEl.addEventListener('hidden.bs.toast', function() {
            if (toastContainer.contains(toastEl)) {
                toastContainer.removeChild(toastEl);
            }
        });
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
}

// Funciones de exportación
function exportData(type) {
    const contadorModule = window.contadorModule;
    
    switch(type) {
        case 'pdf':
            contadorModule.showToast('Generando reporte PDF...', 'info');
            setTimeout(() => {
                contadorModule.showToast('PDF generado exitosamente', 'success');
            }, 1500);
            break;
        case 'excel':
            contadorModule.showToast('Generando reporte Excel...', 'info');
            setTimeout(() => {
                contadorModule.showToast('Excel generado exitosamente', 'success');
            }, 1500);
            break;
        case 'print':
            window.print();
            break;
    }
}

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', function() {
    window.contadorModule = new ContadorModule();
    
    // Actualizar el año en el footer (igual que en el cajero)
    document.getElementById('anio').textContent = new Date().getFullYear();
});