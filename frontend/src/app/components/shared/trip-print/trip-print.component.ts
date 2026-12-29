import { Component, Input, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TripDetail, ExpenseWithDetails, Document } from '../../../core/models';
import { ExportService } from '../../../core/services/export.service';
import { DateFormatService } from '../../../core/services/date-format.service';
import { ToastService } from '../../../core/services/toast.service';

/**
 * Componente de exportación e impresión de resumen de viaje.
 * Genera una vista optimizada para impresión (PDF) con:
 * - Información del viaje
 * - Itinerario por día
 * - Gastos detallados
 * - Documentos adjuntos
 *
 * @example
 * <app-trip-print [trip]="trip" [expenses]="expenses" [documents]="docs" [participants]="participants"></app-trip-print>
 */
@Component({
  selector: 'app-trip-print',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="trip-print" #printContent>
      <header class="trip-print__header">
        <div class="trip-print__logo">MapMyJourney</div>
        <h1 class="trip-print__title">{{ trip()?.title }}</h1>
        <p class="trip-print__subtitle">{{ trip()?.destination }}</p>
      </header>

      <section class="trip-print__info">
        <div class="trip-print__info-grid">
          <div>
            <strong>Fechas:</strong>
            <span>{{ formatDate(trip()?.startDate) }} - {{ formatDate(trip()?.endDate) }}</span>
          </div>
          <div>
            <strong>Presupuesto:</strong>
            <span>€{{ (trip()?.budget || 0) | number:'1.2-2' }}</span>
          </div>
          <div>
            <strong>Presupuesto/persona:</strong>
            <span>€{{ (trip()?.budgetPerPerson || 0) | number:'1.2-2' }}</span>
          </div>
          <div>
            <strong>Participantes:</strong>
            <span>{{ participants()?.length || 0 }}</span>
          </div>
        </div>
      </section>

      <section class="trip-print__expenses">
        <h2>💰 Gastos</h2>
        <table class="trip-print__table">
          <thead>
            <tr>
              <th>Fecha</th>
              <th>Descripción</th>
              <th>Categoría</th>
              <th>Pagado por</th>
              <th>Monto</th>
            </tr>
          </thead>
          <tbody>
            @for (expense of expenses(); track expense.id) {
              <tr>
                <td>{{ formatDate(expense.expenseDate || expense.date) }}</td>
                <td>{{ expense.description }}</td>
                <td>{{ expense.category }}</td>
                <td>{{ expense.paidBy?.name || 'Desconocido' }}</td>
                <td>€{{ expense.amount | number:'1.2-2' }}</td>
              </tr>
            }
          </tbody>
          <tfoot>
            <tr>
              <td colspan="4" class="trip-print__total-label">Total gastado:</td>
              <td class="trip-print__total-value">
                €{{ totalExpenses() | number:'1.2-2' }}
              </td>
            </tr>
          </tfoot>
        </table>
      </section>

      <section class="trip-print__documents" *ngIf="documents().length > 0">
        <h2>📄 Documentos</h2>
        <ul class="trip-print__documents-list">
          @for (doc of documents(); track doc.id) {
            <li class="trip-print__document-item">
              <span class="trip-print__document-icon">{{ getTypeIcon(doc.type) }}</span>
              <span class="trip-print__document-name">{{ doc.name }}</span>
              <span class="trip-print__document-meta">
                {{ doc.uploadedBy }} • {{ formatDate(doc.uploadedAt) }}
              </span>
            </li>
          }
        </ul>
      </section>

      <footer class="trip-print__footer">
        <p>
          Generado por MapMyJourney el {{ formatDate(new Date()) }}.
          Este documento es una copia impresa del viaje.
        </p>
      </footer>
    </div>

    <div class="trip-print__actions">
      <button class="trip-print__btn trip-print__btn--print" (click)="print()" type="button">
        🖨️ Imprimir / Guardar PDF
      </button>
      <button class="trip-print__btn trip-print__btn--csv" (click)="exportCSV()" type="button">
        📥 Exportar Gastos CSV
      </button>
    </div>
  `,
  styles: [`
    .trip-print {
      max-width: 800px;
      margin: 0 auto;
      font-family: var(--font-tertiary);
      color: var(--text-main);
      line-height: var(--line-height-normal);
    }

    .trip-print__header {
      text-align: center;
      padding: var(--spacing-8) 0;
      border-bottom: 2px solid var(--principal-color);
      margin-bottom: var(--spacing-8);
    }

    .trip-print__logo {
      font-size: var(--font-size-tittle-h2);
      font-weight: var(--font-weight-bold);
      color: var(--principal-color);
      font-family: var(--font-primary);
    }

    .trip-print__title {
      margin: var(--spacing-4) 0 var(--spacing-2) 0;
      font-size: var(--font-size-tittle-h1);
      color: var(--text-main);
    }

    .trip-print__subtitle {
      margin: 0;
      color: var(--text-secondary);
      font-size: var(--font-size-medium);
    }

    .trip-print__info {
      margin-bottom: var(--spacing-8);
    }

    .trip-print__info-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: var(--spacing-4);
      background: var(--bg-surface);
      padding: var(--spacing-6);
      border-radius: var(--border-radius-medium);
    }

    .trip-print__expenses {
      margin-bottom: var(--spacing-8);
    }

    .trip-print__table {
      width: 100%;
      border-collapse: collapse;
      margin-top: var(--spacing-4);
    }

    .trip-print__table th,
    .trip-print__table td {
      padding: var(--spacing-3);
      text-align: left;
      border-bottom: 1px solid var(--border-color);
    }

    .trip-print__table th {
      background: var(--hover-bg);
      font-weight: var(--font-weight-semibold);
      color: var(--text-secondary);
      font-size: var(--font-size-extra-small);
      text-transform: uppercase;
    }

    .trip-print__total-label {
      font-weight: var(--font-weight-bold);
      color: var(--text-main);
    }

    .trip-print__total-value {
      font-weight: var(--font-weight-bold);
      color: var(--principal-color);
      font-size: var(--font-size-medium);
    }

    .trip-print__documents-list {
      list-style: none;
      margin: 0;
      padding: 0;
    }

    .trip-print__document-item {
      display: flex;
      align-items: center;
      gap: var(--spacing-3);
      padding: var(--spacing-3);
      background: var(--bg-surface);
      border: 1px solid var(--border-color);
      border-radius: var(--border-radius-small);
      margin-bottom: var(--spacing-3);
    }

    .trip-print__document-icon {
      font-size: 20px;
      flex-shrink: 0;
    }

    .trip-print__document-name {
      font-weight: var(--font-weight-semibold);
      color: var(--text-main);
    }

    .trip-print__document-meta {
      font-size: var(--font-size-extra-small);
      color: var(--text-secondary);
      margin-left: auto;
    }

    .trip-print__footer {
      margin-top: var(--spacing-10);
      padding-top: var(--spacing-6);
      border-top: 1px solid var(--border-color);
      color: var(--text-secondary);
      font-size: var(--font-size-extra-small);
      text-align: center;
    }

    .trip-print__actions {
      display: flex;
      gap: var(--spacing-4);
      justify-content: center;
      margin-top: var(--spacing-8);
      flex-wrap: wrap;
    }

    .trip-print__btn {
      padding: var(--spacing-3) var(--spacing-6);
      border: none;
      border-radius: var(--border-radius-full);
      font-weight: var(--font-weight-semibold);
      cursor: pointer;
      transition: all var(--transition-fast);
      display: inline-flex;
      align-items: center;
      gap: var(--spacing-2);
      font-size: var(--font-size-small);
    }

    .trip-print__btn--print {
      background: var(--principal-color);
      color: var(--text-inverse);
    }

    .trip-print__btn--print:hover {
      background: var(--principal-color-hover);
    }

    .trip-print__btn--csv {
      background: var(--quinary-color);
      color: var(--text-inverse);
    }

    .trip-print__btn--csv:hover {
      background: var(--quinary-color-hover);
    }

    /* Solo se imprime el contenido, no los botones */
    @media print {
      .trip-print__actions {
        display: none !important;
      }
      .trip-print {
        max-width: 100%;
        margin: 0;
      }
      body {
        background: white !important;
      }
    }
  `]
})
export class TripPrintComponent {
  private exportService = inject(ExportService);
  private dateFormatService = inject(DateFormatService);
  private toast = inject(ToastService);

  private _trip = signal<TripDetail | undefined>(undefined);
  readonly trip = this._trip;
  @Input() set tripInput(value: TripDetail | undefined) { this._trip.set(value); }

  private _expenses = signal<ExpenseWithDetails[]>([]);
  readonly expenses = this._expenses;
  @Input() set expensesInput(value: ExpenseWithDetails[] | undefined) { this._expenses.set(value || []); }

  private _docs = signal<Document[]>([]);
  readonly documents = this._docs;
  @Input() set documentsInput(value: Document[] | undefined) { this._docs.set(value || []); }

  private _participants = signal<any[]>([]);
  readonly participants = this._participants;
  @Input() set participantsInput(value: any[] | undefined) { this._participants.set(value || []); }

  formatDate(date: Date | string): string {
    return this.dateFormatService.formatDisplayDate(date);
  }

  totalExpenses(): number {
    return this.expenses().reduce((sum, e) => sum + (e.amount || 0), 0);
  }

  getTypeIcon(type: string): string {
    const icons: Record<string, string> = {
      pdf: '📕', image: '🖼️', document: '📄', spreadsheet: '📊',
      receipt: '🧾', booking: '🎫', passport: '🛂', other: '📎'
    };
    return icons[type] || '📄';
  }

  print(): void {
    window.print();
  }

  exportCSV(): void {
    if (!this.expenses() || this.expenses().length === 0) {
      this.toast.warning('No hay gastos para exportar');
      return;
    }
    const tripName = this.trip()?.title || 'viaje';
    const filename = `gastos-${tripName.replace(/\s+/g, '_')}.csv`;
    this.exportService.exportExpensesToCSV(this.expenses(), filename);
    this.toast.success('Gastos exportados a CSV', 3000);
  }
}
