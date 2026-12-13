import { Injectable, inject } from '@angular/core';
import { Observable, of, throwError, timer } from 'rxjs';
import { switchMap, map } from 'rxjs/operators';
import {
  User,
  AuthResponse,
  Trip,
  Expense,
  CreateExpenseDto,
  ApiPaginatedResponse
} from '../models';
import { DataPersistenceService } from '../../services/data-persistence.service';
import { ItineraryDay } from '../models/itinerary.model';
import { TripFormData } from '../../services/trip.service';

/**
 * LocalApiService - Implementación de API que funciona 100% en localStorage
 *
 * Simula los mismos endpoints que el backend remoto, pero guarda todo en
 * localStorage vía DataPersistenceService. Así la aplicación funciona
 * completamente offline y los datos persisten entre sesiones.
 *
 * Cada método retorna un Observable con un pequeño retardo (300ms) para
 * simular latencia de red real y permitir que los estados de loading
 * se vean correctamente en la UI.
 */
@Injectable({
  providedIn: 'root'
})
export class LocalApiService {
  private persistence = inject(DataPersistenceService);

  // ============================================================================
  // HELPER: Simular latencia de red
  // ============================================================================

  private _delay<T>(value: T, ms: number = 300): Observable<T> {
    return timer(ms).pipe(map(() => value));
  }

  private _error(message: string, status: number = 500): Observable<never> {
    return timer(300).pipe(
      switchMap(() => throwError(() => ({ statusCode: status, message })))
    );
  }

  // ============================================================================
  // AUTH
  // ============================================================================

  login(email: string, password: string): Observable<AuthResponse> {
    const users = this.persistence.getUsers();
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());

    if (!user) {
      return this._error('Usuario no encontrado', 404);
    }

    // En modo local aceptamos cualquier contraseña (demo)
    const token = 'local-token-' + Date.now();
    this.persistence.setToken(token);
    this.persistence.setCurrentUser(user);

    return this._delay({ token, user });
  }

  register(name: string, email: string, password: string): Observable<AuthResponse> {
    const users = this.persistence.getUsers();

    if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
      return this._error('El email ya está registrado', 409);
    }

    const newUser: User = {
      id: 'user-' + Date.now(),
      name,
      email,
      role: 'USER',
      createdAt: new Date().toISOString()
    };

    this.persistence.addUser(newUser);
    const token = 'local-token-' + Date.now();
    this.persistence.setToken(token);
    this.persistence.setCurrentUser(newUser);

    return this._delay({ token, user: newUser });
  }

  getMe(): Observable<User> {
    const token = this.persistence.getToken();
    if (!token) {
      return this._error('No hay sesión activa', 401);
    }

    const user = this.persistence.getCurrentUser();
    if (!user) {
      return this._error('Usuario no encontrado', 404);
    }

    return this._delay(user);
  }

  logout(): void {
    this.persistence.removeToken();
    this.persistence.setCurrentUser(null);
  }

  // ============================================================================
  // TRIPS
  // ============================================================================

  getMyTrips(page: number = 1, pageSize: number = 10): Observable<ApiPaginatedResponse<Trip>> {
    const trips = this.persistence.getTrips();
    const total = trips.length;
    const start = (page - 1) * pageSize;
    const items = trips.slice(start, start + pageSize);

    return this._delay({
      items,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
      hasMore: start + items.length < total
    });
  }

  getTripById(id: number): Observable<Trip> {
    const trip = this.persistence.getTripById(id);
    if (!trip) {
      return this._error('Viaje no encontrado', 404);
    }
    return this._delay(trip);
  }

  createTrip(tripData: TripFormData): Observable<Trip> {
    const user = this.persistence.getCurrentUser();
    const trips = this.persistence.getTrips();
    const newId = trips.length > 0 ? Math.max(...trips.map(t => t.id)) + 1 : 1;

    const newTrip: Trip = {
      id: newId,
      title: tripData.title,
      destination: tripData.destination,
      startDate: tripData.startDate,
      endDate: tripData.endDate,
      budget: tripData.budget,
      budgetPerPerson: tripData.budgetPerPerson,
      description: tripData.description,
      imageUrl: tripData.imageUrl,
      participantIds: user ? [user.id] : [],
      ownerId: user?.id,
      status: 'PLANNING',
      totalExpenses: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    this.persistence.addTrip(newTrip);
    return this._delay(newTrip);
  }

  updateTrip(id: number, tripData: Partial<TripFormData>): Observable<Trip> {
    const trip = this.persistence.getTripById(id);
    if (!trip) {
      return this._error('Viaje no encontrado', 404);
    }

    this.persistence.updateTrip(id, tripData);
    const updated = this.persistence.getTripById(id);
    return this._delay(updated!);
  }

  deleteTrip(id: number): Observable<void> {
    const trip = this.persistence.getTripById(id);
    if (!trip) {
      return this._error('Viaje no encontrado', 404);
    }

    this.persistence.deleteTrip(id);
    return this._delay(undefined);
  }

  // ============================================================================
  // EXPENSES
  // ============================================================================

  getExpensesByTrip(tripId: string, page: number = 1, pageSize: number = 20): Observable<ApiPaginatedResponse<Expense>> {
    const all = this.persistence.getExpensesByTrip(tripId);
    const total = all.length;
    const start = (page - 1) * pageSize;
    const items = all.slice(start, start + pageSize);

    return this._delay({
      items,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
      hasMore: start + items.length < total
    });
  }

  addExpense(dto: CreateExpenseDto): Observable<Expense> {
    const expenses = this.persistence.getExpenses();
    const newId = 'exp-' + Date.now();

    const newExpense: Expense = {
      id: newId,
      tripId: dto.tripId,
      payerId: dto.payerId,
      amount: dto.amount,
      description: dto.description,
      category: dto.category,
      date: dto.date,
      participants: dto.participants,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    this.persistence.addExpense(newExpense);

    // Actualizar totalExpenses del viaje
    const tripIdNum = parseInt(dto.tripId, 10);
    if (!isNaN(tripIdNum)) {
      const trip = this.persistence.getTripById(tripIdNum);
      if (trip) {
        const tripExpenses = this.persistence.getExpensesByTrip(dto.tripId);
        const total = tripExpenses.reduce((s, e) => s + e.amount, 0);
        this.persistence.updateTrip(tripIdNum, { totalExpenses: total });
      }
    }

    return this._delay(newExpense);
  }

  deleteExpense(id: string): Observable<void> {
    const expenses = this.persistence.getExpenses();
    const expense = expenses.find(e => e.id === id);
    if (!expense) {
      return this._error('Gasto no encontrado', 404);
    }

    this.persistence.deleteExpense(id);

    // Recalcular total del viaje
    const tripIdNum = parseInt(expense.tripId, 10);
    if (!isNaN(tripIdNum)) {
      const tripExpenses = this.persistence.getExpensesByTrip(expense.tripId);
      const total = tripExpenses.reduce((s, e) => s + e.amount, 0);
      this.persistence.updateTrip(tripIdNum, { totalExpenses: total });
    }

    return this._delay(undefined);
  }

  // ============================================================================
  // ITINERARY
  // ============================================================================

  getItinerary(tripId: string): Observable<ItineraryDay[]> {
    const days = this.persistence.getItinerary(tripId);
    return this._delay(days);
  }

  saveItinerary(tripId: string, days: ItineraryDay[]): Observable<void> {
    this.persistence.saveItinerary(tripId, days);
    return this._delay(undefined);
  }

  // ============================================================================
  // SEED DATA (solo desarrollo/demo)
  // ============================================================================

  seedDemoData(): void {
    this.persistence.seedDemoData();
  }
}
