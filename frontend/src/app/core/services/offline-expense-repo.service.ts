import { Injectable, inject } from '@angular/core';
import { IndexedDBService } from './indexed-db.service';
import { Expense, ExpenseWithDetails } from '../models';

/**
 * Repositorio offline para gastos usando IndexedDB.
 */
@Injectable({
  providedIn: 'root'
})
export class OfflineExpenseRepo {
  private db = inject(IndexedDBService);

  async saveExpense(expense: Expense | ExpenseWithDetails): Promise<void> {
    await this.db.put('expenses', expense);
  }

  async saveExpenses(expenses: (Expense | ExpenseWithDetails)[]): Promise<void> {
    for (const expense of expenses) {
      await this.saveExpense(expense);
    }
  }

  async getExpense(id: string | number): Promise<ExpenseWithDetails | undefined> {
    return this.db.get<ExpenseWithDetails>('expenses', id);
  }

  async getExpensesByTrip(tripId: string | number): Promise<ExpenseWithDetails[]> {
    return this.db.getAllByIndex<ExpenseWithDetails>('expenses', 'tripId', tripId);
  }

  async getAllExpenses(): Promise<ExpenseWithDetails[]> {
    return this.db.getAll<ExpenseWithDetails>('expenses');
  }

  async deleteExpense(id: string | number): Promise<void> {
    await this.db.delete('expenses', id);
  }
}
