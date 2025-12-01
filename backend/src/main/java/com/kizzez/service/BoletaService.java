package com.kizzez.service;

import org.springframework.stereotype.Service;
import org.springframework.beans.factory.annotation.Autowired;
import com.kizzez.entity.Order;
import com.kizzez.entity.OrderItem;
import com.kizzez.entity.User;
import com.kizzez.repository.OrderRepository;

// Importaciones de iText PDF
import com.itextpdf.text.Document;
import com.itextpdf.text.DocumentException;
import com.itextpdf.text.Element;
import com.itextpdf.text.Font;
import com.itextpdf.text.FontFactory;
import com.itextpdf.text.Paragraph;
import com.itextpdf.text.Phrase;
import com.itextpdf.text.pdf.PdfPCell;
import com.itextpdf.text.pdf.PdfPTable;
import com.itextpdf.text.pdf.PdfWriter;
import com.itextpdf.text.BaseColor;
import com.itextpdf.text.Image;

import java.io.ByteArrayOutputStream;
import java.time.format.DateTimeFormatter;
import java.util.Optional;
import java.math.BigDecimal;
import java.math.RoundingMode;

@Service
public class BoletaService {
    
    private final OrderRepository orderRepository;
    
    @Autowired
    public BoletaService(OrderRepository orderRepository) {
        this.orderRepository = orderRepository;
    }
    
    public byte[] generarBoletaPdf(Long orderId) {
        try {
            // Obtener el pedido desde el repositorio
            Optional<Order> orderOpt = orderRepository.findById(orderId);
            if (orderOpt.isEmpty()) {
                throw new RuntimeException("Pedido no encontrado: " + orderId);
            }
            
            Order order = orderOpt.get();
            return crearPDF(order);
            
        } catch (Exception e) {
            throw new RuntimeException("Error generando boleta: " + e.getMessage(), e);
        }
    }
    
    private byte[] crearPDF(Order order) throws DocumentException, java.io.IOException {
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        Document document = new Document();
        PdfWriter.getInstance(document, baos);
        
        document.open();
        
        // Configuración de colores
        BaseColor colorOro = new BaseColor(212, 175, 55); // Color dorado Kizzez
        BaseColor colorDark = new BaseColor(44, 62, 80);  // Color oscuro
        BaseColor colorLight = new BaseColor(248, 249, 250); // Color claro
        
        // Logo (intentar cargar)
        try {
            Image logo = Image.getInstance("../frontend/src/img/logos/logo_Kizzez.png");
            logo.scaleToFit(80, 80);
            logo.setAlignment(Element.ALIGN_CENTER);
            document.add(logo);
        } catch (Exception e) {
            // Si no hay logo, continuar sin él
            System.out.println("Logo no encontrado, continuando sin logo...");
        }
        
        // Cabecera principal
        Font fontTitulo = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 20, Font.BOLD, colorOro);
        Font fontSubtitulo = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 14, Font.BOLD, colorDark);
        Font fontNormal = FontFactory.getFont(FontFactory.HELVETICA, 10, Font.NORMAL);
        Font fontNegrita = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 10, Font.BOLD);
        Font fontPequena = FontFactory.getFont(FontFactory.HELVETICA, 8, Font.NORMAL);
        
        // Título principal
        Paragraph titulo = new Paragraph("KIZZEZ CAFÉ", fontTitulo);
        titulo.setAlignment(Element.ALIGN_CENTER);
        titulo.setSpacingAfter(5f);
        document.add(titulo);
        
        Paragraph subtitulo = new Paragraph("BOLETA DE VENTA ELECTRÓNICA", fontSubtitulo);
        subtitulo.setAlignment(Element.ALIGN_CENTER);
        subtitulo.setSpacingAfter(15f);
        document.add(subtitulo);
        
        // Información de la boleta
        PdfPTable infoTable = new PdfPTable(2);
        infoTable.setWidthPercentage(100);
        infoTable.setWidths(new float[]{1, 1});
        infoTable.setSpacingAfter(15f);
        
        // Información izquierda - Número y fecha
        PdfPCell leftCell = new PdfPCell();
        leftCell.setBorder(PdfPCell.NO_BORDER);
        leftCell.addElement(new Paragraph("N° BOLETA: " + order.getOrderNumber(), fontNegrita));
        if (order.getCreatedAt() != null) {
            DateTimeFormatter dateFormatter = DateTimeFormatter.ofPattern("dd/MM/yyyy");
            DateTimeFormatter timeFormatter = DateTimeFormatter.ofPattern("HH:mm:ss");
            leftCell.addElement(new Paragraph("FECHA: " + order.getCreatedAt().format(dateFormatter), fontNormal));
            leftCell.addElement(new Paragraph("HORA: " + order.getCreatedAt().format(timeFormatter), fontNormal));
        }
        
        // Información derecha - Estado
        PdfPCell rightCell = new PdfPCell();
        rightCell.setBorder(PdfPCell.NO_BORDER);
        rightCell.setHorizontalAlignment(Element.ALIGN_RIGHT);
        rightCell.addElement(new Paragraph("ESTADO: " + obtenerTextoEstado(order.getStatus()), fontNegrita));
        
        infoTable.addCell(leftCell);
        infoTable.addCell(rightCell);
        document.add(infoTable);
        
        // Línea separadora
        document.add(crearLineaSeparadora());
        
        // Información del cliente
        Paragraph clienteTitulo = new Paragraph("INFORMACIÓN DEL CLIENTE", fontSubtitulo);
        clienteTitulo.setSpacingAfter(10f);
        document.add(clienteTitulo);
        
        PdfPTable clienteTable = new PdfPTable(2);
        clienteTable.setWidthPercentage(100);
        clienteTable.setWidths(new float[]{1, 1});
        clienteTable.setSpacingAfter(15f);
        
        // Datos del cliente
        String nombreCompleto = order.getCustomerName() != null ? order.getCustomerName() : "Cliente";
        String dni = order.getCustomerDni() != null ? order.getCustomerDni() : "No especificado";
        
        // Obtener email y teléfono del usuario si existe
        String email = "No especificado";
        String telefono = "No especificado";
        if (order.getUser() != null) {
            User user = order.getUser();
            email = user.getEmail() != null ? user.getEmail() : "No especificado";
            telefono = user.getPhone() != null ? user.getPhone() : "No especificado";
        }
        
        // Crear celdas de manera segura
        try {
            clienteTable.addCell(crearCeldaConBorde("NOMBRE:", nombreCompleto, fontNegrita, fontNormal));
            clienteTable.addCell(crearCeldaConBorde("EMAIL:", email, fontNegrita, fontNormal));
            clienteTable.addCell(crearCeldaConBorde("DNI:", dni, fontNegrita, fontNormal));
            clienteTable.addCell(crearCeldaConBorde("TELÉFONO:", telefono, fontNegrita, fontNormal));
        } catch (DocumentException e) {
            // Manejar el error de manera elegante
            System.err.println("Error al crear celdas de cliente: " + e.getMessage());
        }
        
        document.add(clienteTable);
        
        // Línea separadora
        document.add(crearLineaSeparadora());
        
        // Detalles de la compra
        Paragraph detallesTitulo = new Paragraph("DETALLES DE LA COMPRA", fontSubtitulo);
        detallesTitulo.setSpacingAfter(10f);
        document.add(detallesTitulo);
        
        // Tabla de productos
        PdfPTable productosTable = new PdfPTable(4);
        productosTable.setWidthPercentage(100);
        productosTable.setWidths(new float[]{3, 1, 2, 2});
        productosTable.setSpacingAfter(15f);
        
        // Encabezados de tabla
        productosTable.addCell(crearCeldaCabecera("PRODUCTO"));
        productosTable.addCell(crearCeldaCabecera("CANT"));
        productosTable.addCell(crearCeldaCabecera("P. UNITARIO"));
        productosTable.addCell(crearCeldaCabecera("SUBTOTAL"));
        
        // Productos
        BigDecimal totalProductos = BigDecimal.ZERO;
        if (order.getOrderItems() != null) {
            for (OrderItem item : order.getOrderItems()) {
                // Obtener el nombre del producto
                String productName = "Producto";
                if (item.getProduct() != null && item.getProduct().getName() != null) {
                    productName = item.getProduct().getName();
                }
                
                // Cálculos
                BigDecimal unitPrice = item.getUnitPrice() != null ? item.getUnitPrice() : BigDecimal.ZERO;
                Integer quantity = item.getQuantity() != null ? item.getQuantity() : 0;
                BigDecimal subtotal = unitPrice.multiply(BigDecimal.valueOf(quantity));
                totalProductos = totalProductos.add(subtotal);
                
                // Agregar fila
                productosTable.addCell(crearCeldaProducto(productName));
                productosTable.addCell(crearCeldaProducto(String.valueOf(quantity)));
                productosTable.addCell(crearCeldaProducto("S/ " + unitPrice.setScale(2, RoundingMode.HALF_UP)));
                productosTable.addCell(crearCeldaProducto("S/ " + subtotal.setScale(2, RoundingMode.HALF_UP)));
            }
        }
        
        document.add(productosTable);
        
        // Línea separadora
        document.add(crearLineaSeparadora());
        
        // Totales
        PdfPTable totalesTable = new PdfPTable(2);
        totalesTable.setWidthPercentage(50);
        totalesTable.setWidths(new float[]{2, 1});
        totalesTable.setHorizontalAlignment(Element.ALIGN_RIGHT);
        totalesTable.setSpacingAfter(15f);
        
        BigDecimal subtotal = order.getTotalAmount() != null ? order.getTotalAmount() : BigDecimal.ZERO;
        BigDecimal descuento = BigDecimal.ZERO; // No tienes campo de descuento
        BigDecimal igv = order.getTaxAmount() != null ? order.getTaxAmount() : BigDecimal.ZERO;
        BigDecimal total = subtotal;
        
        totalesTable.addCell(crearCeldaTotal("Subtotal:", true));
        totalesTable.addCell(crearCeldaTotal("S/ " + subtotal.setScale(2, RoundingMode.HALF_UP), false));
        
        if (descuento.compareTo(BigDecimal.ZERO) > 0) {
            totalesTable.addCell(crearCeldaTotal("Descuento:", true));
            totalesTable.addCell(crearCeldaTotal("-S/ " + descuento.setScale(2, RoundingMode.HALF_UP), false));
        }
        
        if (igv.compareTo(BigDecimal.ZERO) > 0) {
            totalesTable.addCell(crearCeldaTotal("IGV (18%):", true));
            totalesTable.addCell(crearCeldaTotal("S/ " + igv.setScale(2, RoundingMode.HALF_UP), false));
        }
        
        totalesTable.addCell(crearCeldaTotal("TOTAL:", true));
        totalesTable.addCell(crearCeldaTotal("S/ " + total.setScale(2, RoundingMode.HALF_UP), false));
        
        document.add(totalesTable);
        
        // Línea separadora
        document.add(crearLineaSeparadora());
        
        // Información de pago
        PdfPTable pagoTable = new PdfPTable(2);
        pagoTable.setWidthPercentage(100);
        pagoTable.setWidths(new float[]{1, 1});
        pagoTable.setSpacingAfter(20f);
        
        try {
            pagoTable.addCell(crearCeldaConBorde("MÉTODO DE PAGO:", 
                order.getPaymentMethod() != null ? order.getPaymentMethod() : "EFECTIVO", 
                fontNegrita, fontNormal));
            pagoTable.addCell(crearCeldaConBorde("ESTADO:", 
                obtenerTextoEstado(order.getStatus()), 
                fontNegrita, fontNormal));
        } catch (DocumentException e) {
            System.err.println("Error al crear celdas de pago: " + e.getMessage());
        }
        
        document.add(pagoTable);
        
        // Pie de página
        Paragraph agradecimiento = new Paragraph("¡Gracias por su preferencia!", 
            FontFactory.getFont(FontFactory.HELVETICA_BOLD, 10, Font.BOLD, colorOro));
        agradecimiento.setAlignment(Element.ALIGN_CENTER);
        agradecimiento.setSpacingAfter(5f);
        document.add(agradecimiento);
        
        Paragraph infoEmpresa = new Paragraph(
            "Kizzez Café - Especialistas en café de calidad\n" +
            "Av. Principal 123, Los Olivos - Lima\n" +
            "Tel: +51 954 651 321 - Email: info@kizzez.com\n" +
            "Horario: Lun-Dom 07:00 - 21:00", 
            fontPequena);
        infoEmpresa.setAlignment(Element.ALIGN_CENTER);
        infoEmpresa.setSpacingAfter(10f);
        document.add(infoEmpresa);
        
        Paragraph leyenda = new Paragraph(
            "Este documento es una representación impresa de la boleta electrónica\n" +
            "Conserve este comprobante para cualquier reclamo o consulta", 
            FontFactory.getFont(FontFactory.HELVETICA, 6, Font.ITALIC));
        leyenda.setAlignment(Element.ALIGN_CENTER);
        document.add(leyenda);
        
        document.close();
        return baos.toByteArray();
    }
    
    // Métodos auxiliares para crear elementos estilizados
    
    private Paragraph crearLineaSeparadora() {
        Paragraph linea = new Paragraph("____________________________________________________________");
        linea.setSpacingBefore(5f);
        linea.setSpacingAfter(5f);
        return linea;
    }
    
    private PdfPCell crearCeldaCabecera(String texto) {
        PdfPCell cell = new PdfPCell(new Phrase(texto, 
            FontFactory.getFont(FontFactory.HELVETICA_BOLD, 9, Font.BOLD, BaseColor.WHITE)));
        cell.setBackgroundColor(new BaseColor(44, 62, 80));
        cell.setHorizontalAlignment(Element.ALIGN_CENTER);
        cell.setPadding(5);
        cell.setBorder(PdfPCell.BOTTOM | PdfPCell.TOP | PdfPCell.LEFT | PdfPCell.RIGHT);
        return cell;
    }
    
    private PdfPCell crearCeldaProducto(String texto) {
        PdfPCell cell = new PdfPCell(new Phrase(texto, 
            FontFactory.getFont(FontFactory.HELVETICA, 8, Font.NORMAL)));
        cell.setHorizontalAlignment(Element.ALIGN_CENTER);
        cell.setPadding(4);
        cell.setBorder(PdfPCell.BOTTOM | PdfPCell.TOP | PdfPCell.LEFT | PdfPCell.RIGHT);
        return cell;
    }
    
    private PdfPCell crearCeldaConBorde(String etiqueta, String valor, Font fontEtiqueta, Font fontValor) throws DocumentException {
        PdfPTable innerTable = new PdfPTable(2);
        innerTable.setWidthPercentage(100);
        innerTable.setWidths(new float[]{1, 2});
        
        PdfPCell cellEtiqueta = new PdfPCell(new Phrase(etiqueta, fontEtiqueta));
        cellEtiqueta.setBorder(PdfPCell.NO_BORDER);
        cellEtiqueta.setPadding(3);
        
        PdfPCell cellValor = new PdfPCell(new Phrase(valor, fontValor));
        cellValor.setBorder(PdfPCell.NO_BORDER);
        cellValor.setPadding(3);
        
        innerTable.addCell(cellEtiqueta);
        innerTable.addCell(cellValor);
        
        PdfPCell outerCell = new PdfPCell();
        outerCell.addElement(innerTable);
        outerCell.setBorder(PdfPCell.BOTTOM | PdfPCell.TOP | PdfPCell.LEFT | PdfPCell.RIGHT);
        outerCell.setPadding(5);
        
        return outerCell;
    }
    
    private PdfPCell crearCeldaTotal(String texto, boolean isEtiqueta) {
        Font font = isEtiqueta ? 
            FontFactory.getFont(FontFactory.HELVETICA_BOLD, 9, Font.BOLD) :
            FontFactory.getFont(FontFactory.HELVETICA, 9, Font.NORMAL);
            
        PdfPCell cell = new PdfPCell(new Phrase(texto, font));
        cell.setBorder(PdfPCell.NO_BORDER);
        cell.setPadding(3);
        cell.setHorizontalAlignment(isEtiqueta ? Element.ALIGN_RIGHT : Element.ALIGN_LEFT);
        return cell;
    }
    
    private String obtenerTextoEstado(String status) {
        if (status == null) return "Pendiente";
        
        switch (status.toUpperCase()) {
            case "PENDING": return "Pendiente";
            case "CONFIRMED": return "Confirmado";
            case "PREPARING": return "En preparación";
            case "READY": return "Listo para recoger";
            case "DELIVERED": return "Entregado";
            case "COMPLETED": return "Completado";
            case "CANCELLED": return "Cancelado";
            default: return status;
        }
    }
}