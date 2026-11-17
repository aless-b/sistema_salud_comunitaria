import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

/**
 * Utilidad institucional para exportar reportes en Excel (.xlsx) y PDF (.pdf)
 * con identidad formal UAA y paleta de colores institucional.
 */

// Paleta institucional
const COLORS = {
  primary: [26, 59, 93],    // #1a3b5d
  secondary: [116, 161, 168], // #74a1a8
  accent: [240, 196, 131],   // #f0c483
  success: [76, 175, 80],    // #4caf50
  textDark: [30, 41, 59],    // slate-800
  textLight: [100, 116, 139], // slate-500
  bgLight: [244, 249, 252]   // #f4f9fc
};

/**
 * Exporta datos a archivo Excel (.xlsx)
 * @param {Object} options
 * @param {string} options.filename - Nombre del archivo (sin extensión)
 * @param {Array<{ sheetName: string, data: Array<Object>, headers?: Array<string> }>} options.sheets
 */
export function exportToExcel({ filename = 'reporte-censo', sheets = [] }) {
  try {
    const workbook = XLSX.utils.book_new();

    sheets.forEach((sheet) => {
      const sheetName = (sheet.sheetName || 'Datos').substring(0, 31); // Max 31 chars in Excel
      let worksheet;

      if (sheet.data && sheet.data.length > 0) {
        worksheet = XLSX.utils.json_to_sheet(sheet.data);

        // Auto-dimensionar ancho de columnas
        const firstRow = sheet.data[0];
        const colWidths = Object.keys(firstRow).map((key) => {
          const maxValLen = Math.max(
            ...sheet.data.map((row) => (row[key] !== null && row[key] !== undefined ? String(row[key]).length : 0))
          );
          return { wch: Math.max(key.length + 3, maxValLen + 3, 12) };
        });
        worksheet['!cols'] = colWidths;
      } else {
        worksheet = XLSX.utils.aoa_to_sheet([['Sin datos disponibles']]);
      }

      XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
    });

    // Guardar archivo Excel
    XLSX.writeFile(workbook, `${filename}.xlsx`);
    return { success: true };
  } catch (error) {
    console.error('Error al generar Excel:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Exporta reporte en formato PDF formal institucional
 * @param {Object} options
 * @param {string} options.filename - Nombre del archivo (sin extensión)
 * @param {string} options.title - Título principal del reporte
 * @param {string} options.subtitle - Subtítulo descriptivo
 * @param {Array<{ label: string, value: string|number, note?: string }>} [options.summaryCards] - Métricas clave
 * @param {Array<{ title?: string, headers: Array<string>, rows: Array<Array<any>> }>} options.tables - Tablas
 */
export function exportToPDF({
  filename = 'reporte-institucional',
  title = 'Reporte Epidemiológico y Censo Familiar',
  subtitle = 'Sistema de Información en Salud Comunitaria',
  summaryCards = [],
  tables = []
}) {
  try {
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const now = new Date();
    const dateStr = now.toLocaleDateString('es-MX', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
    const timeStr = now.toLocaleTimeString('es-MX', {
      hour: '2-digit',
      minute: '2-digit'
    });

    // ==========================================
    // 1. ENCABEZADO INSTITUCIONAL
    // ==========================================
    // Banda superior azul oscuro
    doc.setFillColor(...COLORS.primary);
    doc.rect(0, 0, pageWidth, 28, 'F');

    // Detalle de línea decorativa dorada
    doc.setFillColor(...COLORS.accent);
    doc.rect(0, 28, pageWidth, 2, 'F');

    // Texto institucional
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.text('UNIVERSIDAD AUTÓNOMA DE AGUASCALIENTES', 15, 12);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(220, 235, 250);
    doc.text('Centro de Ciencias de la Salud • Departamento de Enfermería y Salud Pública', 15, 18);
    doc.text('Sistema Integral de Información Epidemiológica y Censo Familiar', 15, 23);

    // Fecha / Hora a la derecha
    doc.setFontSize(8);
    doc.setTextColor(230, 240, 255);
    doc.text(`Fecha: ${dateStr}`, pageWidth - 15, 14, { align: 'right' });
    doc.text(`Hora: ${timeStr}`, pageWidth - 15, 20, { align: 'right' });

    let currentY = 38;

    // ==========================================
    // 2. TÍTULO Y SUBTÍTULO DEL REPORTE
    // ==========================================
    doc.setTextColor(...COLORS.primary);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.text(title, 15, currentY);

    if (subtitle) {
      currentY += 6;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(...COLORS.textLight);
      doc.text(subtitle, 15, currentY);
    }

    currentY += 8;

    // ==========================================
    // 3. TARJETAS DE RESUMEN (MÉTRICAS CLAVE)
    // ==========================================
    if (summaryCards && summaryCards.length > 0) {
      const cardMargin = 15;
      const totalWidth = pageWidth - (cardMargin * 2);
      const numCards = Math.min(summaryCards.length, 4);
      const cardSpacing = 4;
      const cardWidth = (totalWidth - (cardSpacing * (numCards - 1))) / numCards;
      const cardHeight = 22;

      summaryCards.slice(0, 4).forEach((card, idx) => {
        const cardX = cardMargin + idx * (cardWidth + cardSpacing);

        // Fondo de la tarjeta
        doc.setFillColor(248, 250, 252);
        doc.setDrawColor(203, 213, 225);
        doc.roundedRect(cardX, currentY, cardWidth, cardHeight, 2, 2, 'FD');

        // Borde superior de color primario
        doc.setFillColor(...COLORS.primary);
        doc.rect(cardX, currentY, cardWidth, 1.8, 'F');

        // Etiqueta
        doc.setTextColor(...COLORS.textLight);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.5);
        doc.text(String(card.label || '').toUpperCase(), cardX + 4, currentY + 6.5);

        // Valor
        doc.setTextColor(...COLORS.primary);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(12);
        doc.text(String(card.value ?? '—'), cardX + 4, currentY + 14);

        // Nota opcional
        if (card.note) {
          doc.setTextColor(...COLORS.success);
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(6.5);
          doc.text(String(card.note), cardX + 4, currentY + 19);
        }
      });

      currentY += cardHeight + 8;
    }

    // ==========================================
    // 4. TABLAS DE DATOS
    // ==========================================
    tables.forEach((tbl) => {
      if (tbl.title) {
        // Título de la tabla
        doc.setTextColor(...COLORS.primary);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(11);
        doc.text(tbl.title, 15, currentY);
        currentY += 4;
      }

      autoTable(doc, {
        startY: currentY,
        head: [tbl.headers],
        body: tbl.rows && tbl.rows.length > 0 ? tbl.rows : [['Sin datos registrados']],
        theme: 'striped',
        headStyles: {
          fillColor: COLORS.primary,
          textColor: [255, 255, 255],
          fontStyle: 'bold',
          fontSize: 8.5,
          halign: 'left',
          cellPadding: 3
        },
        bodyStyles: {
          fontSize: 8,
          textColor: COLORS.textDark,
          cellPadding: 2.8
        },
        alternateRowStyles: {
          fillColor: [248, 250, 252]
        },
        margin: { left: 15, right: 15 },
        didDrawPage: (data) => {
          // Actualizar posición Y si continúa
          currentY = data.cursor ? data.cursor.y + 10 : currentY;
        }
      });

      // El startY para la siguiente tabla es determinado por autoTable
      if (doc.lastAutoTable) {
        currentY = doc.lastAutoTable.finalY + 8;
      }
    });

    // ==========================================
    // 5. PIE DE PÁGINA FORMAL (Todas las páginas)
    // ==========================================
    const totalPages = doc.internal.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i);

      // Línea divisoria
      doc.setDrawColor(226, 232, 240);
      doc.line(15, pageHeight - 16, pageWidth - 15, pageHeight - 16);

      // Leyenda legal / institucional
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(...COLORS.textLight);
      doc.text(
        'Documento Oficial de Consulta • Sistema Integral de Salud Comunitaria • Universidad Autónoma de Aguascalientes',
        15,
        pageHeight - 10
      );

      // Número de página
      doc.setFont('helvetica', 'bold');
      doc.text(`Página ${i} de ${totalPages}`, pageWidth - 15, pageHeight - 10, { align: 'right' });
    }

    // Descargar PDF
    doc.save(`${filename}.pdf`);
    return { success: true };
  } catch (error) {
    console.error('Error al generar PDF:', error);
    return { success: false, error: error.message };
  }
}
