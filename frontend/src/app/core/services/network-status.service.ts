import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

/**
 * Servicio para monitorear el estado de conectividad de red.
 * Permite a la aplicación reaccionar cuando el usuario está offline/online.
 *
 * @example
 * this.networkStatus.isOnline$.subscribe(online => {
 *   if (!online) this.toastService.warning('Estás sin conexión');
 * });
 */
@Injectable({
  providedIn: 'root'
})
export class NetworkStatusService {
  private isOnline$ = new BehaviorSubject<boolean>(typeof navigator !== 'undefined' && navigator.onLine);
  private toastService = undefined as any; // Se inyecta lazy para evitar dependencia circular

  constructor() {
    if (typeof window !== 'undefined' && typeof navigator !== 'undefined') {
      window.addEventListener('online', () => this.isOnline$.next(true));
      window.addEventListener('offline', () => this.isOnline$.next(false));
    }
  }

  /**
   * Observable que emite true cuando hay conexión, false cuando no.
   */
  get isOnline(): Observable<boolean> {
    return this.isOnline$.asObservable();
  }

  /**
   * Valor actual de conectividad.
   */
  get currentStatus(): boolean {
    return this.isOnline$.value;
  }

  /**
   * Verifica si hay conexión en este momento.
   */
  checkConnection(): Promise<boolean> {
    return fetch('/', { method: 'HEAD', mode: 'no-cors' })
      .then(() => true)
      .catch(() => false);
  }
}
