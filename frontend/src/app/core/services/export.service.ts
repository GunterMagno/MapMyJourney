import { Injectable } from '@angular/core';

/**
 * Servicio de exportación de datos.
 * Permite exportar gastos e itinerarios a CSV y generar PDFs simples para imprimir.
 *
 * @example
 * this.exportService.exportExpensesToCSV(expenses, 'gastos-viaje.csv');
 * this.exportService.printItinerary(itineraryDays);
 */
@Injectable({
  providedIn: 'root'
})
export class ExportService {

  /**
   * Exporta una lista de gastos a archivo CSV.
   */
  exportExpensesToCSV(expenses: any[], filename: string = 'gastos-viaje.csv'): void {
    if (!expenses || expenses.length === 0) {
      console.warn('No hay gastos para exportar');
      return;
    }

    const headers = ['Fecha', 'Descripción', 'Pagado por', 'Monto (€)', 'Tipo de división'];
    const rows = expenses.map(expense => [
      expense.expenseDate || expense.date || '',
      expense.description || '',
      expense.paidBy?.name || expense.payer || '',
      expense.amount || '',
      expense.splitType || ''
    ]);

    const csvContent = this.arrayToCSV(headers, rows);
    this.downloadFile(csvContent, filename, 'text/csv');
  }

  /**
   * Exporta itinerario a CSV.
   */
  exportItineraryToCSV(days: any[], filename: string = 'itinerario-viaje.csv'): void {
    if (!days || days.length === 0) {
      console.warn('No hay itinerario para exportar');
      return;
    }

    const headers = ['Día', 'Fecha', 'Actividad', 'Hora', 'Duración (min)', 'Ubicación', 'Notas'];
    const rows: string[][] = [];

    days.forEach((day, dayIndex) => {
      const activities = day.activities || day.items || [];
      activities.forEach((activity: any) => {
        rows.push([
          `Día ${dayIndex + 1}`,
          day.date || '',
          activity.title || activity.description || activity || '',
          activity.startTime || activity.time || '',
          activity.duration || '',
          activity.location || '',
          activity.notes || ''
        ]);
      });
    });

    const csvContent = this.arrayToCSV(headers, rows);
    this.downloadFile(csvContent, filename, 'text/csv');
  }

  /**
   * Convierte encabezados y filas a formato CSV.
   */
  private arrayToCSV(headers: string[], rows: string[][]): string {
    const escapeCsv = (val: string): string => {
      if (val === null || val === undefined) return '';
      const str = String(val);
      if (str.includes(',') || str.includes('"') || str.includes('\n')) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    const headerRow = headers.map(h => escapeCsv(h)).join(',');
    const dataRows = rows.map(row => row.map(cell => escapeCsv(cell)).join(',')).join('\n');

    return `${headerRow}\n${dataRows}`;
  }

  /**
   * Descarga un archivo con el contenido dado.
   */
  private downloadFile(content: string, filename: string, mimeType: string): void {
    const blob = new Blob([content], { type: mimeType });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  }

  /**
   * Imprime el contenido de un elemento HTML con estilos de impresión.
   */
  printElement(elementId: string, title: string = 'MapMyJourney - Impresión'): void {
    const element = document.getElementById(elementId);
    if (!element) {
      console.warn(`Elemento con ID '${elementId}' no encontrado para imprimir`);
      return;
    }

    const printWindow = window.open('', '_blank', 'width=800,height=600');
    if (!printWindow) {
      console.warn('No se pudo abrir ventana de impresión');
      return;
    }

    printWindow.document.write(`
      <!DOCTYPE html>
      <html lang="es">
      <head>
        <meta charset="utf-8">
        <title>${title}</title>
        <style>
          @page {
            margin: 2cm;
            size: A4 portrait;
          }
          body {
            font-family: 'Mulish', sans-serif;
            font-size: 12pt;
            line-height: 1.4;
            color: #000;
          }
          h1, h2, h3, h4 {
            color: #000;
            page-break-after: avoid;
          }
          .no-print, header, footer, nav, .sidebar, .toast, .loading-spinner {
            display: none !important;
          }
          table, .expense-item, .activity-item {
            page-break-inside: avoid;
            border: 1px solid #000;
          }
          @media print {
            body { -webkit-print-color-adjust: exact; }
          }
        </style>
      </head>
      <body onload="window.print(); window.close();">
        ${element.outerHTML}
      </body>
      </html>
    `);
    printWindow.document.close();
  }
}
