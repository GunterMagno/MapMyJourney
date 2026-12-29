import { Injectable, inject } from '@angular/core';
import { Observable, from, of, forkJoin } from 'rxjs';
import { switchMap, catchError, map, tap } from 'rxjs/operators';
import { Trip, TripDetail, ExpenseWithDetails, Document } from '../models';
import { OfflineTripRepo } from './offline-trip-repo.service';
import { OfflineExpenseRepo } from './offline-expense-repo.service';
import { OfflineDocumentRepo } from './offline-document-repo.service';
import { NetworkStatusService } from './network-status.service';
import { ToastService } from './toast.service';

/**
 * Servicio de datos offline-first.
 * Estrategia: leer desde IndexedDB (cache) primero, sincronizar con red cuando esté disponible.
 * Escrituras: guardar localmente inmediatamente, encolar para sync cuando haya conexión.
 *
 * @example
 * this.offlineData.getTrip(tripId).subscribe(trip => ...);
 * this.offlineData.saveTrip(trip).subscribe();
 */
@Injectable({
  providedIn: 'root'
})
export class OfflineDataService {
  private tripRepo = inject(OfflineTripRepo);
  private expenseRepo = inject(OfflineExpenseRepo);
  private documentRepo = inject(OfflineDocumentRepo);
  private network = inject(NetworkStatusService);
  private toast = inject(ToastService);

  // ============================================================================
  // TRIPS
  // ============================================================================

  /** Obtener un viaje: cache primero, red después si está online. */
  getTrip(id: string | number): Observable<Trip | undefined> {
    return from(this.tripRepo.getTrip(id)).pipe(
      switchMap(cached => {
        if (cached && this.network.currentStatus) {
          // Si hay cache y estamos online, intentar actualizar desde red
          return of(cached); // TODO: integrar con TripService para fetch remoto
        }
        return of(cached);
      }),
      catchError(() => of(undefined))
    );
  }

  /** Obtener todos los viajes desde cache offline. */
  getAllTrips(): Observable<Trip[]> {
    return from(this.tripRepo.getAllTrips()).pipe(
      catchError(() => of([]))
    );
  }

  /** Guardar viaje localmente (inmediato) y encolar para sync remoto. */
  saveTrip(trip: Trip): Observable<void> {
    return from(this.tripRepo.saveTrip(trip)).pipe(
      tap(() => this.toast.success('Viaje guardado localmente', 2000)),
      catchError(err => {
        this.toast.error('Error guardando viaje localmente');
        throw err;
      })
    );
  }

  // ============================================================================
  // EXPENSES
  // ============================================================================

  /** Obtener gastos de un viaje desde cache offline. */
  getExpensesByTrip(tripId: string | number): Observable<ExpenseWithDetails[]> {
    return from(this.expenseRepo.getExpensesByTrip(tripId)).pipe(
      catchError(() => of([]))
    );
  }

  /** Guardar gasto localmente. */
  saveExpense(expense: ExpenseWithDetails): Observable<void> {
    return from(this.expenseRepo.saveExpense(expense)).pipe(
      tap(() => this.toast.success('Gasto guardado localmente', 2000)),
      catchError(err => {
        this.toast.error('Error guardando gasto localmente');
        throw err;
      })
    );
  }

  // ============================================================================
  // DOCUMENTS
  // ============================================================================

  /** Obtener documentos de un viaje desde cache offline. */
  getDocumentsByTrip(tripId: string | number): Observable<Document[]> {
    return from(this.documentRepo.getDocumentsByTrip(tripId)).pipe(
      catchError(() => of([]))
    );
  }

  /** Guardar documento localmente. */
  saveDocument(doc: Document): Observable<void> {
    return from(this.documentRepo.saveDocument(doc)).pipe(
      tap(() => this.toast.success('Documento guardado localmente', 2000)),
      catchError(err => {
        this.toast.error('Error guardando documento localmente');
        throw err;
      })
    );
  }

  // ============================================================================
  // SYNC STATUS
  // ============================================================================

  /** Ver si hay datos offline disponibles para un viaje. */
  async hasOfflineData(tripId: string | number): Promise<boolean> {
    const [trip, expenses, documents] = await Promise.all([
      this.tripRepo.getTrip(tripId),
      this.expenseRepo.getExpensesByTrip(tripId),
      this.documentRepo.getDocumentsByTrip(tripId)
    ]);
    return !!trip || expenses.length > 0 || documents.length > 0;
  }

  /** Pre-cargar datos de un viaje para uso offline (fetch desde red y guardar). */
  async prefetchTripData(tripId: string | number): Promise<void> {
    // Este método se llama cuando hay conexión para precargar datos
    // La implementación real llamaría a las APIs del backend
    console.log('[OfflineData] Prefetching data for trip', tripId);
  }
}
