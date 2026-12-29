import { Injectable, NgZone } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface ToastAction {
  label: string;
  onAction: () => void;
}

export interface Toast {
  id: string;
  message: string;
  type: ToastType;
  duration?: number;
  action?: ToastAction;
  showProgress?: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class ToastService {
  private toasts$ = new BehaviorSubject<Toast[]>([]);
  private timeoutMap = new Map<string, any>();
  private static counter = 0;

  constructor(private ngZone: NgZone) {}

  getToasts(): Observable<Toast[]> {
    return this.toasts$.asObservable();
  }

  private generateId(): string {
    return `toast-${Date.now()}-${++ToastService.counter}`;
  }

  show(
    message: string,
    type: ToastType = 'info',
    duration: number = 3000,
    options?: { action?: ToastAction; showProgress?: boolean }
  ): void {
    const id = this.generateId();
    const toast: Toast = {
      id,
      message,
      type,
      duration,
      action: options?.action,
      showProgress: options?.showProgress ?? false
    };

    const currentToasts = this.toasts$.getValue();
    this.toasts$.next([...currentToasts, toast]);

    // Auto-remove after duration
    if (duration > 0) {
      this.ngZone.runOutsideAngular(() => {
        const timeoutId = setTimeout(() => {
          this.ngZone.run(() => {
            this.remove(id);
          });
        }, duration);
        this.timeoutMap.set(id, timeoutId);
      });
    }
  }

  success(message: string, duration: number = 3000, options?: { action?: ToastAction }): void {
    this.show(message, 'success', duration, options);
  }

  error(message: string, duration: number = 5000, options?: { action?: ToastAction }): void {
    this.show(message, 'error', duration, options);
  }

  info(message: string, duration: number = 3000, options?: { action?: ToastAction }): void {
    this.show(message, 'info', duration, options);
  }

  warning(message: string, duration: number = 4000, options?: { action?: ToastAction }): void {
    this.show(message, 'warning', duration, options);
  }

  /**
   * Muestra un toast con acción de deshacer (útil para eliminaciones).
   */
  undo(message: string, onUndo: () => void, duration: number = 5000): void {
    this.show(message, 'warning', duration, {
      action: { label: 'Deshacer', onAction: onUndo },
      showProgress: true
    });
  }

  remove(id: string): void {
    // Limpiar timeout si existe
    const timeoutId = this.timeoutMap.get(id);
    if (timeoutId) {
      clearTimeout(timeoutId);
      this.timeoutMap.delete(id);
    }

    const currentToasts = this.toasts$.getValue();
    this.toasts$.next(currentToasts.filter(t => t.id !== id));
  }

  clear(): void {
    // Limpiar todos los timeouts
    this.timeoutMap.forEach(timeoutId => clearTimeout(timeoutId));
    this.timeoutMap.clear();
    this.toasts$.next([]);
  }
}
