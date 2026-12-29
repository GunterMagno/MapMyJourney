import { Component, OnInit, inject, computed, signal, effect, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { ExpenseStore, TripStore } from '../../../../core/store';
import { Expense, Participant } from '../../../../core/models';
import { AuthService } from '../../../../services/auth.service';
import { DateFormatService } from '../../../../core/services/date-format.service';
import { AddExpenseModalComponent } from './modals/add-expense-modal.component';
import { ExportService } from '../../../../core/services/export.service';
import { ToastService } from '../../../../core/services/toast.service';

// Interfaz para un día con fecha
interface DayWithDate {
  date: Date;
  dayIndex: number;
}

@Component({
  selector: 'app-expenses',
  standalone: true,
  imports: [CommonModule, AddExpenseModalComponent],
  templateUrl: './expenses.component.html',
  styleUrl: './expenses.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ExpensesComponent implements OnInit {
  private readonly expenseStore = inject(ExpenseStore);
  private readonly tripStore = inject(TripStore);
  private readonly route = inject(ActivatedRoute);
  private readonly authService = inject(AuthService);
  private readonly dateFormatService = inject(DateFormatService);
  private readonly exportService = inject(ExportService);
  private readonly toastService = inject(ToastService);

  // Colores cíclicos para los días
  readonly DAY_COLORS = [
    'var(--principal-color)',
    'var(--secondary-color)',
    'var(--quinary-color)',
    'var(--quaternary-color)',
    '#9C27B0'
  ];

  // Signals
  tripId = signal<string>('');
  selectedDate = signal<string>('');
  showAddExpenseModal = signal<boolean>(false);
  currentUserId = signal<string>('');
  currentUserName = signal<string>('');
  preselectedDate = signal<string>('');
  settledPayments = signal<Set<string>>(new Set());
  isLoading = signal<boolean>(true);

  // Computed signals
  expenses = this.expenseStore.expenses;
  totalExpenses = this.expenseStore.totalBudgetUsed;
  participants = computed(() => this.tripStore.tripDetail()?.participants || []);
  tripDateBounds = computed(() => {
    const trip = this.tripStore.tripDetail();
    const start = trip?.startDate ? this.normalizeDate(trip.startDate) : '';
    const end = trip?.endDate ? this.normalizeDate(trip.endDate) : '';
    return { start, end };
  });

  /**
   * Computed: Todos los días del viaje
   */
  days = computed(() => {
    const trip = this.tripStore.tripDetail();
    if (!trip?.startDate || !trip?.endDate) {
      return [];
    }

    const daysList: DayWithDate[] = [];
    const start = new Date(trip.startDate);
    const end = new Date(trip.endDate);

    const adjustedEnd = new Date(end);
    adjustedEnd.setDate(adjustedEnd.getDate() + 1);

    let dayIndex = 0;
    for (let d = new Date(start); d < adjustedEnd; d.setDate(d.getDate() + 1)) {
      daysList.push({
        date: new Date(d),
        dayIndex: dayIndex
      });
      dayIndex++;
    }

    return daysList;
  });

  /**
   * Mantener la fecha seleccionada dentro del rango del viaje
   */
  readonly clampSelectedDate = effect(() => {
    const daysList = this.days();

    if (daysList.length === 0) {
      return;
    }

    const current = this.selectedDate();
    const validDates = daysList.map(d => d.date.toISOString().split('T')[0]);

    if (!current || !validDates.includes(current)) {
      const fallback = daysList[0].date.toISOString().split('T')[0];
      this.selectedDate.set(fallback);
    }
  });

  /**
   * Gastos agregados por categoría
   */
  aggregatedExpenses = computed(() => {
    const expensesByCategory = new Map<string, {
      category: string;
      description: string;
      payerIds: string[];
      total: number;
      latestDate: string;
    }>();

    this.expenses().forEach(expense => {
      const key = expense.category;
      const existing = expensesByCategory.get(key);

      if (existing) {
        existing.total += expense.amount;
        if (!existing.payerIds.includes(expense.payerId)) {
          existing.payerIds.push(expense.payerId);
        }
        if (new Date(expense.date) > new Date(existing.latestDate)) {
          existing.latestDate = expense.date;
        }
      } else {
        expensesByCategory.set(key, {
          category: expense.category,
          description: this.getCategoryDescription(expense.category),
          payerIds: [expense.payerId],
          total: expense.amount,
          latestDate: expense.date
        });
      }
    });

    return Array.from(expensesByCategory.values()).map(item => ({
      ...item,
      payerNames: item.payerIds
        .map(id => this.getParticipantName(id))
        .join(' / ')
    }));
  });

  /**
   * Obtener rango de fechas del viaje
   */
  tripDateRange = computed(() => {
    const trip = this.tripStore.tripDetail();

    if (!trip?.startDate || !trip?.endDate) {
      return [];
    }

    const dates: string[] = [];
    const start = new Date(trip.startDate);
    const end = new Date(trip.endDate);

    const adjustedEnd = new Date(end);
    adjustedEnd.setDate(adjustedEnd.getDate() + 1);

    for (let d = new Date(start); d < adjustedEnd; d.setDate(d.getDate() + 1)) {
      const dateStr = d.toISOString().split('T')[0];
      dates.push(dateStr);
    }

    return dates.sort();
  });

  /**
   * Obtener todas las fechas únicas con gastos
   */
  uniqueDates = computed(() => {
    const daysList = this.days();
    const expenseDates = new Set(this.expenses().map(e => e.date));

    const allDates = new Set(
      daysList.map(d => d.date.toISOString().split('T')[0])
    );
    expenseDates.forEach(date => allDates.add(date));

    return Array.from(allDates).sort();
  });

  /**
   * Gastos del día seleccionado
   */
  expensesForSelectedDate = computed(() => {
    const selected = this.selectedDate();
    return this.expenses()
      .filter(e => e.date === selected)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  });

  /**
   * Total gastos del día seleccionado
   */
  totalForSelectedDate = computed(() => {
    return this.expensesForSelectedDate()
      .reduce((sum, expense) => sum + expense.amount, 0);
  });

  /**
   * Presupuesto del viaje
   */
  tripBudget = computed(() => {
    const trip = this.tripStore.tripDetail();
    return trip?.budget || 0;
  });

  /**
   * Presupuesto restante
   */
  remainingBudget = computed(() => {
    return Math.max(0, this.tripBudget() - this.totalExpenses());
  });

  /**
   * Porcentaje de presupuesto usado
   */
  budgetPercentage = computed(() => {
    const budget = this.tripBudget();
    if (budget === 0) return 0;
    return Math.min(100, (this.totalExpenses() / budget) * 100);
  });

  /**
   * Obtener total por día
   */
  getTotalForDate = (date: string): number => {
    return this.expenses()
      .filter(e => e.date === date)
      .reduce((sum, expense) => sum + expense.amount, 0);
  };

  /**
   * Obtener color cíclico para un día según su índice
   */
  getDayColor = (date: string): string => {
    const index = this.tripDateRange().indexOf(date);
    return index >= 0 ? this.DAY_COLORS[index % this.DAY_COLORS.length] : 'var(--principal-color)';
  };

  /**
   * Mapping de categorías a emojis/iconos
   */
  categoryIcons: Record<string, string> = {
    'TRANSPORT': '✈️',
    'ACCOMMODATION': '🏨',
    'FOOD': '🍽️',
    'ACTIVITIES': '🎭',
    'OTHER': '📦'
  };

  /**
   * Deudas pendientes
   */
  debts = computed(() => {
    const debtsMap = new Map<string, number>();
    const participants = this.participants();
    const currentId = this.currentUserId();
    const currentName = this.currentUserName();

    this.expenses().forEach(expense => {
      const amountPerParticipant = expense.amount / expense.participants.length;

      expense.participants.forEach(participantId => {
        if (participantId !== expense.payerId) {
          const key = `${participantId}|${expense.payerId}`;
          debtsMap.set(key, (debtsMap.get(key) || 0) + amountPerParticipant);
        }
      });
    });

    return Array.from(debtsMap.entries()).map(([key, amount]) => {
      const [debtorId, creditorId] = key.split('|');

      let debtorName = 'Desconocido';
      if (debtorId === currentId) {
        debtorName = currentName;
      } else {
        debtorName = participants.find(p => p.id === debtorId)?.name || 'Desconocido';
      }

      let creditorName = 'Desconocido';
      if (creditorId === currentId) {
        creditorName = currentName;
      } else {
        creditorName = participants.find(p => p.id === creditorId)?.name || 'Desconocido';
      }

      return { debtor: debtorName, creditor: creditorName, amount };
    });
  });

  /**
   * Pagos pendientes
   */
  pendingPayments = computed(() => {
    return this.debts()
      .filter(debt => !this.settledPayments().has(`${debt.debtor}|${debt.creditor}`))
      .map((debt, index) => ({
        id: `${debt.debtor}|${debt.creditor}|${index}`,
        debtor: debt.debtor,
        creditor: debt.creditor,
        amount: debt.amount
      }));
  });

  ngOnInit(): void {
    const currentUser = this.authService.getCurrentUser();
    if (currentUser) {
      this.currentUserId.set(currentUser.id);
      this.currentUserName.set(currentUser.name);
    }

    this.route.params.subscribe(params => {
      const id = params['id'];
      if (id) {
        this.tripId.set(id);
        this.isLoading.set(true);
        this.expenseStore.loadExpensesByTrip(id);
        this.tripStore.loadTripDetail(id);

        // Simular loading state por UX (en producción se quitaría y se usaría el loading del store)
        setTimeout(() => {
          this.isLoading.set(false);
        }, 800);
      }
    });
  }

  /**
   * Formatea fecha para mostrar en formato DD-MM-YYYY
   */
  formatDateForSelector(dateStr: string): { day: number; month: string; dayName: string } {
    return this.dateFormatService.getDateParts(dateStr);
  }

  /**
   * Formatea fecha completa en formato legible
   */
  formatDateComplete(dateStr: string): string {
    if (!dateStr) return '';
    return this.dateFormatService.formatDisplayDate(dateStr);
  }

  /**
   * Seleccionar una fecha
   */
  selectDate(dateOrString: Date | string): void {
    let dateStr: string;
    if (dateOrString instanceof Date) {
      dateStr = dateOrString.toISOString().split('T')[0];
    } else {
      dateStr = dateOrString;
    }

    const validDates = this.days().map(d => d.date.toISOString().split('T')[0]);
    if (validDates.includes(dateStr)) {
      this.selectedDate.set(dateStr);
    }
  }

  /**
   * Abrir modal para añadir gasto
   */
  openAddExpenseModal(): void {
    this.showAddExpenseModal.set(true);
  }

  /**
   * Cerrar modal de añadir gasto
   */
  closeAddExpenseModal(): void {
    this.showAddExpenseModal.set(false);
  }

  /**
   * Normaliza fecha a formato interno
   */
  private normalizeDate(dateStr: string): string {
    return this.dateFormatService.normalizeDate(dateStr);
  }

  /**
   * Eliminar gasto con confirmación y toast
   */
  deleteExpense(expenseId: string): void {
    if (confirm('¿Estás seguro de que deseas eliminar este gasto?')) {
      this.expenseStore.deleteExpense(expenseId).subscribe({
        next: () => {
          this.toastService.success('Gasto eliminado correctamente');
        },
        error: (err) => {
          console.error('Error al eliminar gasto:', err);
          this.toastService.error('Error al eliminar el gasto. Inténtalo de nuevo.');
        }
      });
    }
  }

  /**
   * Obtener nombre de participante por ID
   */
  getParticipantName(id: string): string {
    return this.participants().find(p => p.id === id)?.name || 'Desconocido';
  }

  /**
   * Obtener avatar de participante por ID
   */
  getParticipantAvatar(id: string): string {
    return this.participants().find(p => p.id === id)?.avatar || 'assets/default-avatar.webp';
  }

  /**
   * Saldar una deuda
   */
  settleDebt(debtor: string, creditor: string): void {
    console.log(`Saldando deuda de ${debtor} a ${creditor}`);
  }

  /**
   * Obtener descripción de categoría
   */
  getCategoryDescription(category: string): string {
    const categoryMap: Record<string, string> = {
      'TRANSPORT': 'Billetes del vuelo',
      'ACCOMMODATION': 'Pago Alojamiento',
      'FOOD': 'Comida',
      'ACTIVITIES': 'Actividades',
      'OTHER': 'Otros gastos'
    };
    return categoryMap[category] || category;
  }

  /**
   * Obtener icono para una categoría
   */
  getCategoryIcon(category: string): string {
    const categoryIcons: Record<string, string> = {
      'TRANSPORT': '✈️',
      'ACCOMMODATION': '🏨',
      'FOOD': '🍽️',
      'ACTIVITIES': '🎭',
      'OTHER': '📦'
    };
    return categoryIcons[category] || '📦';
  }

  /**
   * Obtener texto con participantes divididos
   */
  getSplitParticipantsText(participantIds: string[]): string {
    return participantIds
      .map(id => this.getParticipantName(id))
      .join(', ');
  }

  /**
   * Capitalizar primera letra de una cadena
   */
  capitalize(str: string): string {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  }

  /**
   * Abrir modal para editar un gasto
   */
  openEditExpenseModal(expense: Expense): void {
    console.log('Editar gasto:', expense);
    this.openAddExpenseModal();
  }

  /**
   * Abrir modal para añadir gasto para una fecha específica
   */
  openAddExpenseModalForDate(date: string): void {
    this.preselectedDate.set(date);
    this.showAddExpenseModal.set(true);
  }

  /**
   * Manejador cuando se crea un gasto exitosamente
   */
  onExpenseAdded(expense: any): void {
    this.toastService.success('Gasto añadido correctamente');
  }

  /**
   * Verificar si un gasto está marcado como pagado
   */
  isExpensePaid(expenseId: string): boolean {
    return false;
  }

  /**
   * Abrir detalles de un gasto
   */
  openExpenseDetails(expense: Expense): void {
    console.log('Abriendo detalles del gasto:', expense);
  }

  /**
   * Marcar un pago como saldado
   */
  markPaymentAsSettled(paymentId: string): void {
    const settled = new Set(this.settledPayments());
    settled.add(paymentId);
    this.settledPayments.set(settled);
  }

  // ============================================
  // NUEVAS FUNCIONALIDADES - Exportación e Impresión
  // ============================================

  /**
   * Exportar gastos a CSV
   */
  exportToCSV(): void {
    const expensesList = this.expenses();
    if (!expensesList || expensesList.length === 0) {
      this.toastService.warning('No hay gastos para exportar');
      return;
    }

    const trip = this.tripStore.tripDetail();
    const filename = trip ? `gastos-${trip.title?.replace(/\s+/g, '_') || 'viaje'}.csv` : 'gastos-viaje.csv';

    this.exportService.exportExpensesToCSV(expensesList, filename);
    this.toastService.success('Gastos exportados a CSV correctamente');
  }

  /**
   * Imprimir resumen de gastos
   */
  printExpenses(): void {
    const trip = this.tripStore.tripDetail();
    const expensesList = this.expenses();

    if (!expensesList || expensesList.length === 0) {
      this.toastService.warning('No hay gastos para imprimir');
      return;
    }

    // Crear contenedor temporal para imprimir
    const printContent = document.createElement('div');
    printContent.id = 'expenses-print';
    printContent.className = 'print-only';
    printContent.innerHTML = `
      <div class="print-header">
        <h1>Resumen de Gastos</h1>
        <h2>${trip?.title || 'Viaje'}</h2>
        <p>${trip?.destination || ''}</p>
      </div>
      <div class="print-trip-info">
        <div>
          <strong>Presupuesto:</strong> €${this.tripBudget()?.toFixed(2) || '0.00'}
        </div>
        <div>
          <strong>Gastado:</strong> €${this.totalExpenses()?.toFixed(2) || '0.00'}
        </div>
        <div>
          <strong>Restante:</strong> €${this.remainingBudget()?.toFixed(2) || '0.00'}
        </div>
      </div>
      <table>
        <thead>
          <tr>
            <th>Fecha</th>
            <th>Descripción</th>
            <th>Pagado por</th>
            <th>Monto (€)</th>
            <th>Participantes</th>
          </tr>
        </thead>
        <tbody>
          ${expensesList.map(e => `
            <tr>
              <td>${this.formatDateComplete(e.date)}</td>
              <td>${e.description}</td>
              <td>${this.getParticipantName(e.payerId)}</td>
              <td>€${e.amount?.toFixed(2) || '0.00'}</td>
              <td>${this.getSplitParticipantsText(e.participants || [])}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;

    document.body.appendChild(printContent);
    this.exportService.printElement('expenses-print', 'Resumen de Gastos - MapMyJourney');
    document.body.removeChild(printContent);
  }
}
