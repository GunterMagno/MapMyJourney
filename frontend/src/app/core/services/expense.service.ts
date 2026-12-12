/**
 * Expense Service - Lógica de negocio para Gastos con persistencia local
 *
 * Ahora usa LocalApiService internamente, por lo que todos los gastos
 * se guardan en localStorage y persisten entre sesiones.
 */

import { Injectable, inject } from '@angular/core';
import { Observable, of, map } from 'rxjs';
import { LocalApiService } from './local-api.service';
import { DataPersistenceService } from '../../services/data-persistence.service';
import {
  Expense,
  CreateExpenseDto,
  UpdateExpenseDto,
  ExpenseWithDetails,
  ApiPaginatedResponse
} from '../models';

export interface Settlement {
  from: string; // ID del usuario que debe
  to: string;   // ID del usuario que recibe
  amount: number;
}

@Injectable({
  providedIn: 'root'
})
export class ExpenseService {
  private api = inject(LocalApiService);
  private persistence = inject(DataPersistenceService);
  private readonly endpoint = 'expenses';

  /**
   * Obtener todos los gastos de un viaje
   * @param tripId ID del viaje
   * @param page Número de página (default: 1)
   * @param pageSize Elementos por página (default: 20)
   */
  getExpensesByTrip(
    tripId: string,
    page: number = 1,
    pageSize: number = 20
  ): Observable<ApiPaginatedResponse<ExpenseWithDetails>> {
    return this.api.getExpensesByTrip(tripId, page, pageSize).pipe(
      // Transformar Expense[] a ExpenseWithDetails[] (agregar detalles básicos)
      map(response => {
        const user = this.persistence.getCurrentUser();
        const withDetails: ExpenseWithDetails[] = response.items.map(expense => ({
          ...expense,
          payer: {
            id: expense.payerId,
            name: user?.id === expense.payerId ? user?.name || 'Usuario' : 'Usuario',
            email: user?.id === expense.payerId ? user?.email || '' : '',
            avatar: undefined
          },
          participantDetails: expense.participants.map(id => ({
            id,
            name: user?.id === id ? user?.name || 'Usuario' : 'Usuario',
            email: '',
            shareAmount: expense.amount / expense.participants.length
          }))
        }));
        return {
          ...response,
          items: withDetails
        };
      })
    );
  }

  /**
   * Obtener detalle de un gasto específico
   * @param expenseId ID del gasto
   */
  getExpenseDetails(expenseId: string): Observable<ExpenseWithDetails> {
    const expenses = this.persistence.getExpenses();
    const expense = expenses.find(e => e.id === expenseId);
    if (!expense) {
      return new Observable(observer => observer.error({ statusCode: 404, message: 'Gasto no encontrado' }));
    }
    return of(expense as unknown as ExpenseWithDetails);
  }

  /**
   * Crear un nuevo gasto
   * @param expense Datos del gasto
   */
  addExpense(expense: CreateExpenseDto): Observable<Expense> {
    return this.api.addExpense(expense);
  }

  /**
   * Actualizar un gasto existente
   * @param expenseId ID del gasto
   * @param updates Datos a actualizar
   */
  updateExpense(expenseId: string, updates: Partial<UpdateExpenseDto>): Observable<Expense> {
    const expenses = this.persistence.getExpenses();
    const index = expenses.findIndex(e => e.id === expenseId);
    if (index === -1) {
      return new Observable(observer => observer.error({ statusCode: 404, message: 'Gasto no encontrado' }));
    }

    const updated = { ...expenses[index], ...updates };
    expenses[index] = updated;
    this.persistence.saveExpenses(expenses);

    // Recalcular total del viaje
    const tripIdNum = parseInt(updated.tripId, 10);
    if (!isNaN(tripIdNum)) {
      const tripExpenses = this.persistence.getExpensesByTrip(updated.tripId);
      const total = tripExpenses.reduce((s, e) => s + e.amount, 0);
      this.persistence.updateTrip(tripIdNum, { totalExpenses: total });
    }

    return of(updated);
  }

  /**
   * Eliminar un gasto
   * @param expenseId ID del gasto
   */
  deleteExpense(expenseId: string): Observable<void> {
    return this.api.deleteExpense(expenseId);
  }

  /**
   * Obtener liquidaciones de un viaje (quién debe dinero a quién)
   * @param tripId ID del viaje
   */
  getSettlements(tripId: string): Observable<Settlement[]> {
    const expenses = this.persistence.getExpensesByTrip(tripId);
    const user = this.persistence.getCurrentUser();
    const userId = user?.id || '';

    // Calcular cuánto pagó cada persona y cuánto le corresponde a cada uno
    const payerTotals: Record<string, number> = {};
    const participantTotals: Record<string, number> = {};

    expenses.forEach(exp => {
      payerTotals[exp.payerId] = (payerTotals[exp.payerId] || 0) + exp.amount;
      const share = exp.amount / exp.participants.length;
      exp.participants.forEach(p => {
        participantTotals[p] = (participantTotals[p] || 0) + share;
      });
    });

    const settlements: Settlement[] = [];
    const allUsers = new Set([...Object.keys(payerTotals), ...Object.keys(participantTotals)]);

    allUsers.forEach(u => {
      const paid = payerTotals[u] || 0;
      const owes = participantTotals[u] || 0;
      const diff = paid - owes;

      if (diff > 0.01) {
        // Esta persona debe recibir dinero
        settlements.push({ from: userId, to: u, amount: Math.round(diff * 100) / 100 });
      } else if (diff < -0.01) {
        // Esta persona debe pagar dinero
        settlements.push({ from: u, to: userId, amount: Math.round(Math.abs(diff) * 100) / 100 });
      }
    });

    return of(settlements);
  }

  /**
   * Obtener resumen de gastos por persona en un viaje
   * @param tripId ID del viaje
   */
  getExpenseSummary(tripId: string): Observable<Record<string, number>> {
    const expenses = this.persistence.getExpensesByTrip(tripId);
    const summary: Record<string, number> = {};

    expenses.forEach(exp => {
      summary[exp.payerId] = (summary[exp.payerId] || 0) + exp.amount;
    });

    return of(summary);
  }

  /**
   * Marcar un gasto como pagado
   * @param expenseId ID del gasto
   */
  markAsPaid(expenseId: string): Observable<Expense> {
    return this.updateExpense(expenseId, {} as Partial<UpdateExpenseDto>);
  }
}
