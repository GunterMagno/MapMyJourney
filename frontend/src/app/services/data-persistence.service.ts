import { Injectable } from '@angular/core';
import { User, Trip, Expense, CreateExpenseDto, Participant } from '../core/models';
import { ItineraryDay } from '../core/models/itinerary.model';

/**
 * DataPersistenceService - Capa de persistencia local con localStorage
 *
 * Permite que MapMyJourney funcione completamente sin backend remoto.
 * Todos los datos (usuarios, viajes, gastos, itinerarios) se guardan
 * en localStorage del navegador, por lo que persisten entre sesiones.
 *
 * Claves utilizadas en localStorage:
 * - mmj_users:        Usuarios registrados
 * - mmj_trips:        Viajes creados
 * - mmj_expenses:     Gastos registrados
 * - mmj_itineraries:  Itinerarios (map: tripId -> días)
 * - mmj_auth_token:   Token de sesión actual
 * - mmj_current_user: Usuario logueado actualmente
 */
@Injectable({
  providedIn: 'root'
})
export class DataPersistenceService {
  private readonly KEYS = {
    USERS: 'mmj_users',
    TRIPS: 'mmj_trips',
    EXPENSES: 'mmj_expenses',
    ITINERARIES: 'mmj_itineraries',
    SHARED_TRIPS: 'mmj_shared_trips',  // map: shareCode -> tripId
    POLLS: 'mmj_polls',
    DOCUMENTS: 'mmj_documents',
    CHATS: 'mmj_chats',  // map: tripId -> mensajes[]
    AUTH_TOKEN: 'mmj_auth_token',
    CURRENT_USER: 'mmj_current_user'
  };

  // ============================================================================
  // USUARIOS
  // ============================================================================

  getUsers(): User[] {
    return this._get<User[]>(this.KEYS.USERS, []);
  }

  saveUsers(users: User[]): void {
    this._set(this.KEYS.USERS, users);
  }

  findUserByEmail(email: string): User | undefined {
    return this.getUsers().find(u => u.email.toLowerCase() === email.toLowerCase());
  }

  addUser(user: User): void {
    const users = this.getUsers();
    users.push(user);
    this.saveUsers(users);
  }

  // ============================================================================
  // VIAJES
  // ============================================================================

  getTrips(): Trip[] {
    return this._get<Trip[]>(this.KEYS.TRIPS, []);
  }

  saveTrips(trips: Trip[]): void {
    this._set(this.KEYS.TRIPS, trips);
  }

  getTripById(id: number): Trip | undefined {
    return this.getTrips().find(t => t.id === id);
  }

  addTrip(trip: Trip): void {
    const trips = this.getTrips();
    trips.push(trip);
    this.saveTrips(trips);
  }

  updateTrip(id: number, changes: Partial<Trip>): void {
    const trips = this.getTrips();
    const index = trips.findIndex(t => t.id === id);
    if (index !== -1) {
      trips[index] = { ...trips[index], ...changes };
      this.saveTrips(trips);
    }
  }

  deleteTrip(id: number): void {
    const trips = this.getTrips().filter(t => t.id !== id);
    this.saveTrips(trips);
    // También limpiar gastos e itinerario de ese viaje
    this.deleteExpensesByTrip(String(id));
    this.deleteItinerary(String(id));
    // Limpiar código de compartir si existe
    this.removeShareCode(String(id));
  }

  // ============================================================================
  // PARTICIPANTES DE VIAJE
  // ============================================================================

  getTripParticipants(tripId: string): Participant[] {
    const trip = this.getTripById(parseInt(tripId));
    if (!trip || !trip.participantIds) return [];
    const users = this.getUsers();
    return trip.participantIds
      .map(id => users.find(u => u.id === id))
      .filter((u): u is User => u !== undefined)
      .map(u => ({
        id: u.id,
        name: u.name,
        email: u.email,
        avatar: u.avatar,
        role: u.id === trip.ownerId ? 'OWNER' : 'PARTICIPANT'
      }));
  }

  addTripParticipant(tripId: string, userId: string): void {
    const trips = this.getTrips();
    const trip = trips.find(t => t.id === parseInt(tripId));
    if (!trip) return;
    if (!trip.participantIds) trip.participantIds = [];
    if (!trip.participantIds.includes(userId)) {
      trip.participantIds.push(userId);
      this.saveTrips(trips);
    }
  }

  removeTripParticipant(tripId: string, userId: string): void {
    const trips = this.getTrips();
    const trip = trips.find(t => t.id === parseInt(tripId));
    if (!trip || !trip.participantIds) return;
    trip.participantIds = trip.participantIds.filter(id => id !== userId);
    this.saveTrips(trips);
  }

  isTripLeader(tripId: number, userId: string): boolean {
    const trip = this.getTripById(tripId);
    return trip?.ownerId === userId;
  }

  // ============================================================================
  // COMPARTIR VIAJES (continuación)
  // ============================================================================

  getShareCode(tripId: string): string | null {
    const shared = this._get<Record<string, string>>(this.KEYS.SHARED_TRIPS, {});
    return shared[tripId] || null;
  }

  setShareCode(tripId: string, code: string): void {
    const shared = this._get<Record<string, string>>(this.KEYS.SHARED_TRIPS, {});
    shared[tripId] = code;
    this._set(this.KEYS.SHARED_TRIPS, shared);
  }

  removeShareCode(tripId: string): void {
    const shared = this._get<Record<string, string>>(this.KEYS.SHARED_TRIPS, {});
    delete shared[tripId];
    this._set(this.KEYS.SHARED_TRIPS, shared);
  }

  getTripByShareCode(code: string): number | null {
    const shared = this._get<Record<string, string>>(this.KEYS.SHARED_TRIPS, {});
    const tripId = Object.keys(shared).find(k => shared[k] === code);
    return tripId ? parseInt(tripId, 10) : null;
  }

  // ============================================================================
  // GASTOS
  // ============================================================================

  getExpenses(): Expense[] {
    return this._get<Expense[]>(this.KEYS.EXPENSES, []);
  }

  saveExpenses(expenses: Expense[]): void {
    this._set(this.KEYS.EXPENSES, expenses);
  }

  getExpensesByTrip(tripId: string): Expense[] {
    return this.getExpenses().filter(e => e.tripId === tripId);
  }

  addExpense(expense: Expense): void {
    const expenses = this.getExpenses();
    expenses.push(expense);
    this.saveExpenses(expenses);
  }

  deleteExpense(id: string): void {
    const expenses = this.getExpenses().filter(e => e.id !== id);
    this.saveExpenses(expenses);
  }

  deleteExpensesByTrip(tripId: string): void {
    const expenses = this.getExpenses().filter(e => e.tripId !== tripId);
    this.saveExpenses(expenses);
  }

  // ============================================================================
  // ITINERARIOS
  // ============================================================================

  getItinerary(tripId: string): ItineraryDay[] {
    const all = this._get<Record<string, ItineraryDay[]>>(this.KEYS.ITINERARIES, {});
    return all[tripId] || [];
  }

  saveItinerary(tripId: string, days: ItineraryDay[]): void {
    const all = this._get<Record<string, ItineraryDay[]>>(this.KEYS.ITINERARIES, {});
    all[tripId] = days;
    this._set(this.KEYS.ITINERARIES, all);
  }

  deleteItinerary(tripId: string): void {
    const all = this._get<Record<string, ItineraryDay[]>>(this.KEYS.ITINERARIES, {});
    delete all[tripId];
    this._set(this.KEYS.ITINERARIES, all);
  }

  // ============================================================================
  // AUTENTICACIÓN
  // ============================================================================

  getToken(): string | null {
    return this._get<string | null>(this.KEYS.AUTH_TOKEN, null);
  }

  setToken(token: string): void {
    this._set(this.KEYS.AUTH_TOKEN, token);
  }

  removeToken(): void {
    localStorage.removeItem(this.KEYS.AUTH_TOKEN);
  }

  getCurrentUser(): User | null {
    return this._get<User | null>(this.KEYS.CURRENT_USER, null);
  }

  setCurrentUser(user: User | null): void {
    if (user) {
      this._set(this.KEYS.CURRENT_USER, user);
    } else {
      localStorage.removeItem(this.KEYS.CURRENT_USER);
    }
  }

  // ============================================================================
  // UTILIDADES PRIVADAS
  // ============================================================================

  private _get<T>(key: string, defaultValue: T): T {
    if (typeof localStorage === 'undefined') return defaultValue;
    try {
      const raw = localStorage.getItem(key);
      if (raw === null || raw === undefined) return defaultValue;
      return JSON.parse(raw) as T;
    } catch {
      return defaultValue;
    }
  }

  private _set<T>(key: string, value: T): void {
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // localStorage lleno o bloqueado - ignorar silenciosamente
    }
  }

  // ============================================================================
  // DATOS INICIALES (seed)
  // ============================================================================

  /**
   * Inicializa datos de prueba si no existen nada guardado.
   * Útil para demostrar la aplicación sin tener que crear todo desde cero.
   */
  seedDemoData(): void {
    // No sobrescribir si ya hay datos
    if (this.getUsers().length > 0 || this.getTrips().length > 0) {
      return;
    }

    const now = new Date().toISOString();

    // Usuario demo
    const demoUser: User = {
      id: 'user-1',
      name: 'Usuario Demo',
      email: 'demo@mapmyjourney.com',
      avatar: undefined,
      role: 'USER',
      createdAt: now
    };
    this.addUser(demoUser);
    this.setCurrentUser(demoUser);
    this.setToken('demo-token-' + Date.now());

    // Viaje demo
    const demoTrip: Trip = {
      id: 1,
      title: 'Viaje a Japón',
      destination: 'Tokio, Kioto, Osaka',
      startDate: '2026-03-10',
      endDate: '2026-03-20',
      budget: 2500,
      budgetPerPerson: 2500,
      description: 'Aventura por Japón visitando templos, ciudades y comida increíble.',
      imageUrl: undefined,
      participantIds: ['user-1'],
      ownerId: 'user-1',
      status: 'PLANNING',
      totalExpenses: 0,
      createdAt: now,
      updatedAt: now
    };
    this.addTrip(demoTrip);

    // Gastos demo
    const demoExpenses: Expense[] = [
      {
        id: 'exp-1',
        tripId: '1',
        payerId: 'user-1',
        amount: 1200,
        description: 'Vuelos redondo',
        category: 'TRANSPORT',
        date: '2026-03-01',
        participants: ['user-1'],
        createdAt: now,
        updatedAt: now
      },
      {
        id: 'exp-2',
        tripId: '1',
        payerId: 'user-1',
        amount: 800,
        description: 'Alojamiento 10 noches',
        category: 'ACCOMMODATION',
        date: '2026-03-02',
        participants: ['user-1'],
        createdAt: now,
        updatedAt: now
      },
      {
        id: 'exp-3',
        tripId: '1',
        payerId: 'user-1',
        amount: 150,
        description: 'Comida primera cena',
        category: 'FOOD',
        date: '2026-03-10',
        participants: ['user-1'],
        createdAt: now,
        updatedAt: now
      }
    ];
    demoExpenses.forEach(e => this.addExpense(e));

    // Actualizar totalExpenses del viaje
    this.updateTrip(1, { totalExpenses: demoExpenses.reduce((s, e) => s + e.amount, 0) });

    // Itinerario demo (11 días)
    const itineraryDays: ItineraryDay[] = [];
    const start = new Date('2026-03-10');
    const end = new Date('2026-03-20');
    let current = new Date(start);
    let dayIndex = 0;

    while (current <= end) {
      const dayItems: any[] = [];
      if (dayIndex === 0) {
        dayItems.push({
          id: 'item-1',
          type: 'ACTIVITY',
          title: 'Llegada a Tokio y check-in',
          time: '14:00',
          duration: 120,
          description: 'Recoger el alojamiento y descansar del viaje',
          location: 'Tokio',
          isCompleted: false,
          category: 'TRANSPORT',
          order: 0
        });
      }
      if (dayIndex === 1) {
        dayItems.push({
          id: 'item-2',
          type: 'ACTIVITY',
          title: 'Visita al Templo Senso-ji',
          time: '09:00',
          duration: 180,
          description: 'Templo budista más antiguo de Tokio en Asakusa',
          location: 'Asakusa, Tokio',
          isCompleted: false,
          category: 'ACTIVITIES',
          order: 0
        });
      }

      itineraryDays.push({
        id: `day-${dayIndex}`,
        date: new Date(current),
        dayIndex,
        items: dayItems,
        isCompleted: dayItems.every(i => i.isCompleted),
        title: `Día ${dayIndex + 1}`
      });

      current.setDate(current.getDate() + 1);
      dayIndex++;
    }

    this.saveItinerary('1', itineraryDays);
  }

  // ============================================================================
  // ENCUESTAS (POLLs)
  // ============================================================================

  getPolls(): any[] {
    return this._get<any[]>(this.KEYS.POLLS, []);
  }

  savePolls(polls: any[]): void {
    this._set(this.KEYS.POLLS, polls);
  }

  // ============================================================================
  // DOCUMENTOS OFFLINE
  // ============================================================================

  getDocuments(): any[] {
    return this._get<any[]>(this.KEYS.DOCUMENTS, []);
  }

  saveDocuments(documents: any[]): void {
    this._set(this.KEYS.DOCUMENTS, documents);
  }

  addDocument(document: any): void {
    const docs = this.getDocuments();
    docs.push(document);
    this.saveDocuments(docs);
  }

  deleteDocument(id: string): void {
    const docs = this.getDocuments().filter(d => d.id !== id);
    this.saveDocuments(docs);
  }

  // ============================================================================
  // CHAT
  // ============================================================================

  getChatMessages(tripId: string): any[] {
    const all = this._get<Record<string, any[]>>(this.KEYS.CHATS, {});
    return all[tripId] || [];
  }

  saveChatMessages(tripId: string, messages: any[]): void {
    const all = this._get<Record<string, any[]>>(this.KEYS.CHATS, {});
    all[tripId] = messages;
    this._set(this.KEYS.CHATS, all);
  }

  addChatMessage(tripId: string, message: any): void {
    const all = this._get<Record<string, any[]>>(this.KEYS.CHATS, {});
    if (!all[tripId]) all[tripId] = [];
    all[tripId].push(message);
    this._set(this.KEYS.CHATS, all);
  }
}
