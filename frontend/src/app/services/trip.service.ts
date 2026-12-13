import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { LocalApiService } from '../core/services/local-api.service';
import { DataPersistenceService } from './data-persistence.service';
import { ApiPaginatedResponse } from '../core/models';

export interface TripFormData {
  title: string;
  destination: string;
  description?: string;
  imageUrl?: string;
  startDate: string;
  endDate: string;
  budget?: number;
}

export interface Trip {
  id: number;
  title: string;
  destination: string;
  startDate: string;
  endDate: string;
  budget?: number;
  description?: string;
  tripCode?: string;
  imageUrl?: string;
  participantIds?: string[];
  ownerId?: string;
  status?: 'PLANNING' | 'ONGOING' | 'COMPLETED' | 'CANCELLED';
  totalExpenses?: number;
  createdAt?: string;
  updatedAt?: string;
  currentUserRole?: string;
  members?: any[];
}

/**
 * TripService - Gestión de viajes con persistencia local (localStorage)
 *
 * Ahora usa LocalApiService internamente, por lo que todos los datos
 * se guardan en localStorage y persisten entre sesiones sin necesidad
 * de un backend remoto.
 */
@Injectable({
  providedIn: 'root'
})
export class TripService {
  private api = inject(LocalApiService);
  private persistence = inject(DataPersistenceService);

  /**
   * Crear un nuevo viaje
   * POST /api/trips
   */
  createTrip(tripData: TripFormData): Observable<Trip> {
    console.log('TripService.createTrip (local) called with:', tripData);
    return this.api.createTrip(tripData);
  }

  /**
   * Obtener todos los viajes del usuario autenticado
   * GET /api/trips/my-trips
   */
  getUserTrips(): Observable<Trip[]> {
    const trips = this.persistence.getTrips();
    return new Observable(observer => {
      observer.next(trips);
      observer.complete();
    });
  }

  /**
   * Obtener un viaje específico por ID
   * GET /api/trips/:id
   */
  getTripById(id: number): Observable<Trip> {
    return this.api.getTripById(id);
  }

  /**
   * Cargar viajes paginados (usado por TripStore)
   * GET /api/trips/my-trips?page=&pageSize=
   */
  getMyTrips(page: number = 1, pageSize: number = 10): Observable<ApiPaginatedResponse<Trip>> {
    return this.api.getMyTrips(page, pageSize);
  }

  /**
   * Actualizar un viaje
   * PUT /api/trips/:id
   */
  updateTrip(id: number, tripData: Partial<TripFormData>): Observable<Trip> {
    return this.api.updateTrip(id, tripData);
  }

  /**
   * Eliminar un viaje
   * DELETE /api/trips/:id
   */
  deleteTrip(id: number): Observable<void> {
    return this.api.deleteTrip(id);
  }

  /**
   * Generar código único para compartir un viaje
   * Devuelve el código de compartir
   */
  shareTrip(tripId: number): Observable<string> {
    const trip = this.persistence.getTripById(tripId);
    if (!trip) {
      return new Observable(observer => observer.error({ statusCode: 404, message: 'Viaje no encontrado' }));
    }

    // Generar código único si no existe
    let code = trip.shareCode;
    if (!code) {
      code = 'MMJ-' + Math.random().toString(36).substring(2, 8).toUpperCase();
      this.persistence.setShareCode(String(tripId), code);
      this.persistence.updateTrip(tripId, { shareCode: code });
    }

    return new Observable(observer => {
      observer.next(code);
      observer.complete();
    });
  }

  /**
   * Obtener un viaje por su código de compartir
   * GET /api/trips/shared/:code
   */
  getSharedTrip(code: string): Observable<Trip> {
    const tripId = this.persistence.getTripByShareCode(code);
    if (!tripId) {
      return new Observable(observer => observer.error({ statusCode: 404, message: 'Código de compartir no válido' }));
    }
    return this.api.getTripById(tripId);
  }

  /**
   * Guarda un borrador de viaje en sessionStorage (flujo invitado)
   */
  saveGuestTrip(tripData: TripFormData): void {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem('guest_trip_draft', JSON.stringify(tripData));
      console.log('✓ Guest trip saved to sessionStorage:', tripData);
    }
  }

  /**
   * Obtiene el borrador de viaje guardado en sessionStorage
   */
  getGuestTrip(): TripFormData | null {
    if (typeof sessionStorage === 'undefined') return null;
    const saved = sessionStorage.getItem('guest_trip_draft');
    return saved ? JSON.parse(saved) : null;
  }

  /**
   * Elimina el borrador de viaje de sessionStorage
   */
  clearGuestTrip(): void {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.removeItem('guest_trip_draft');
      console.log('✓ Guest trip cleared from sessionStorage');
    }
  }
}
