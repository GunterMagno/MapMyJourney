import { Injectable, inject } from '@angular/core';
import { IndexedDBService } from './indexed-db.service';
import { Trip, TripDetail } from '../models';

/**
 * Repositorio offline para viajes usando IndexedDB.
 * Permite leer viajes guardados localmente sin conexión.
 */
@Injectable({
  providedIn: 'root'
})
export class OfflineTripRepo {
  private db = inject(IndexedDBService);

  async saveTrip(trip: Trip): Promise<void> {
    await this.db.put('trips', trip);
  }

  async saveTrips(trips: Trip[]): Promise<void> {
    for (const trip of trips) {
      await this.saveTrip(trip);
    }
  }

  async getTrip(id: string | number): Promise<Trip | undefined> {
    return this.db.get<Trip>('trips', id);
  }

  async getAllTrips(): Promise<Trip[]> {
    return this.db.getAll<Trip>('trips');
  }

  async saveTripDetail(detail: TripDetail): Promise<void> {
    await this.db.put('trips', detail);
  }

  async getTripDetail(id: string | number): Promise<TripDetail | undefined> {
    return this.db.get<TripDetail>('trips', id);
  }

  async deleteTrip(id: string | number): Promise<void> {
    await this.db.delete('trips', id);
  }
}
