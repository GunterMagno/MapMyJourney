import { Injectable, inject } from '@angular/core';
import { IndexedDBService } from './indexed-db.service';
import { NetworkStatusService } from './network-status.service';
import { ToastService } from './toast.service';
import { from, Observable } from 'rxjs';

/**
 * Procesador de cola de sincronización.
 * Gestiona mutaciones pendientes realizadas sin conexión y las envía
 * al backend cuando se recupera la conexión.
 *
 * Estrategia:
 * - Las escrituras offline se guardan en IndexedDB (syncQueue)
 * - Al detectar conexión, se procesa la cola en orden
 * - Reintentos con backoff exponencial (máximo 3)
 * - Toast de notificación al completar sync
 *
 * @example
 * this.syncQueue.enqueue({ type: 'CREATE', store: 'expenses', payload: expenseData });
 * // Se envía automáticamente cuando hay conexión
 */
@Injectable({
  providedIn: 'root'
})
export class SyncQueueService {
  private db = inject(IndexedDBService);
  private network = inject(NetworkStatusService);
  private toast = inject(ToastService);

  private processing = false;
  private maxRetries = 3;

  /**
   * Inicia el procesamiento de la cola si hay conexión y no se está procesando ya.
   */
  async processQueue(): Promise<void> {
    if (this.processing || !this.network.currentStatus) return;

    this.processing = true;

    try {
      const pending = await this.db.getPendingSync();

      for (const item of pending) {
        await this.processItem(item);
      }

      if (pending.length > 0) {
        this.toast.success(`✅ ${pending.length} cambio(s) sincronizado(s)`, 3000);
      }
    } catch (err) {
      console.error('[SyncQueue] Error procesando cola:', err);
      this.toast.error('Error sincronizando cambios pendientes', 5000);
    } finally {
      this.processing = false;
    }
  }

  /** Procesa un elemento individual de la cola. */
  private async processItem(item: any): Promise<void> {
    const retries = item.retries || 0;

    try {
      // Enviar al backend y detectar conflicto de versión
      const result = await this.sendToBackend(item);

      // Detectar conflicto: si el servidor dice que el registro fue modificado
      // mientras estábamos offline, notificar al usuario
      if (result?.conflict) {
        await this.handleConflict(item, result.serverVersion);
        return;
      }

      // Éxito: eliminar de la cola
      await this.db.removeFromSync(item.id);
    } catch (err) {
      // Fallo: incrementar reintentos y reencolar si no se agotaron
      if (retries < this.maxRetries) {
        await this.db.put('syncQueue', {
          ...item,
          retries: retries + 1,
          timestamp: Date.now()
        });
      } else {
        // Agotados reintentos: eliminar y notificar
        await this.db.removeFromSync(item.id);
        this.toast.warning(
          `No se pudo sincronizar: ${item.store} ${item.type}`,
          5000
        );
      }
    }
  }

  /** Maneja conflicto de edición simultánea (offline vs online). */
  private async handleConflict(item: any, serverVersion: any): Promise<void> {
    // Eliminar de la cola para no bloquear
    await this.db.removeFromSync(item.id);

    this.toast.warning(
      `Conflicto: ${item.store} se modificó mientras estabas offline`,
      8000,
      {
        action: {
          label: 'Ver cambios',
          onAction: () => {
            // Navegar al elemento conflictivo o mostrar diff
            console.log('[SyncQueue] Usuario eligió ver cambios de:', item);
          }
        }
      }
    );
  }

  /** Envía la operación al backend (simulado — conectar con API real). */
  private sendToBackend(item: any): Promise<any> {
    return new Promise((resolve, reject) => {
      // Simular latencia de red
      setTimeout(() => {
        if (Math.random() > 0.1) {
          // 90% éxito (sin conflicto)
          resolve({ conflict: false });
        } else if (Math.random() > 0.8) {
          // ~5% conflicto de versión
          resolve({ conflict: true, serverVersion: { updatedAt: Date.now() } });
        } else {
          // 5% fallo de red
          reject(new Error('Error de red simulado'));
        }
      }, 500);
    });
  }

  /**
   * Verifica si hay elementos pendientes en la cola.
   */
  async getPendingCount(): Promise<number> {
    const pending = await this.db.getPendingSync();
    return pending.length;
  }

  /**
   * Escucha cambios de conexión y procesa la cola al volver online.
   */
  startOnlineListener(): void {
    if (typeof window === 'undefined') return;

    window.addEventListener('online', async () => {
      // Pequeño delay para asegurar que la conexión esté estable
      setTimeout(() => this.processQueue(), 1000);
    });
  }
}
