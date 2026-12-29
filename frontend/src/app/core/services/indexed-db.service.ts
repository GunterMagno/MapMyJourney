import { Injectable, inject } from '@angular/core';

/**
 * Servicio de bajo nivel para IndexedDB.
 * Proporciona almacenamiento offline persistente para viajes, gastos y documentos.
 *
 * Todas las operaciones son asíncronas y retornan Promises.
 * La base de datos se llama "mapmyjourney" con versión 1.
 *
 * @example
 * await db.put('trips', { id: 1, title: 'Viaje a París' });
 * const trip = await db.get('trips', 1);
 * await db.delete('trips', 1);
 */
@Injectable({
  providedIn: 'root'
})
export class IndexedDBService {
  private dbName = 'mapmyjourney';
  private version = 1;
  private dbPromise: Promise<IDBDatabase> | null = null;

  private get db(): Promise<IDBDatabase> {
    if (!this.dbPromise) {
      this.dbPromise = this.openDB();
    }
    return this.dbPromise;
  }

  private openDB(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.version);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        // Almacén de viajes
        if (!db.objectStoreNames.contains('trips')) {
          const tripStore = db.createObjectStore('trips', { keyPath: 'id' });
          tripStore.createIndex('title', 'title', { unique: false });
          tripStore.createIndex('updatedAt', 'updatedAt', { unique: false });
        }

        // Almacén de gastos
        if (!db.objectStoreNames.contains('expenses')) {
          const expenseStore = db.createObjectStore('expenses', { keyPath: 'id' });
          expenseStore.createIndex('tripId', 'tripId', { unique: false });
          expenseStore.createIndex('date', 'date', { unique: false });
        }

        // Almacén de documentos
        if (!db.objectStoreNames.contains('documents')) {
          const docStore = db.createObjectStore('documents', { keyPath: 'id' });
          docStore.createIndex('tripId', 'tripId', { unique: false });
          docStore.createIndex('type', 'type', { unique: false });
        }

        // Almacén de cambios pendientes (cola de sincronización)
        if (!db.objectStoreNames.contains('syncQueue')) {
          const syncStore = db.createObjectStore('syncQueue', { keyPath: 'id', autoIncrement: true });
          syncStore.createIndex('timestamp', 'timestamp', { unique: false });
        }
      };
    });
  }

  // ============================================================================
  // OPERACIONES CRUD GENÉRICAS
  // ============================================================================

  private async transaction<T>(storeName: string, mode: IDBTransactionMode, fn: (store: IDBObjectStore) => T): Promise<T> {
    const db = await this.db;
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, mode);
      const store = tx.objectStore(storeName);
      try {
        const result = fn(store);
        tx.oncomplete = () => resolve(result);
        tx.onerror = () => reject(tx.error);
      } catch (err) {
        reject(err);
      }
    });
  }

  /** Guardar o actualizar un registro. */
  async put<T>(storeName: string, value: T): Promise<void> {
    await this.transaction(storeName, 'readwrite', (store) => {
      store.put(value);
    });
  }

  /** Obtener un registro por clave. */
  async get<T>(storeName: string, key: string | number): Promise<T | undefined> {
    return this.transaction(storeName, 'readonly', (store) => {
      const req = store.get(key);
      return req.result as T | undefined;
    });
  }

  /** Obtener todos los registros de un almacén. */
  async getAll<T>(storeName: string): Promise<T[]> {
    return this.transaction(storeName, 'readonly', (store) => {
      const req = store.getAll();
      return req.result as T[];
    });
  }

  /** Obtener registros filtrados por índice. */
  async getAllByIndex<T>(storeName: string, indexName: string, value: any): Promise<T[]> {
    return this.transaction(storeName, 'readonly', (store) => {
      const index = store.index(indexName);
      const req = index.getAll(IDBKeyRange.only(value));
      return req.result as T[];
    });
  }

  /** Eliminar un registro por clave. */
  async delete(storeName: string, key: string | number): Promise<void> {
    await this.transaction(storeName, 'readwrite', (store) => {
      store.delete(key);
    });
  }

  /** Limpiar todo un almacén. */
  async clear(storeName: string): Promise<void> {
    await this.transaction(storeName, 'readwrite', (store) => {
      store.clear();
    });
  }

  // ============================================================================
  // COLA DE SINCRONIZACIÓN (syncQueue)
  // ============================================================================

  /** Agregar una operación pendiente a la cola de sync. */
  async enqueueSync(operation: {
    type: 'CREATE' | 'UPDATE' | 'DELETE';
    store: string;
    payload: any;
  }): Promise<void> {
    await this.put('syncQueue', {
      ...operation,
      timestamp: Date.now(),
      retries: 0
    });
  }

  /** Obtener todas las operaciones pendientes ordenadas por tiempo. */
  async getPendingSync(): Promise<any[]> {
    return this.getAll('syncQueue');
  }

  /** Eliminar una operación de la cola por su ID. */
  async removeFromSync(id: number): Promise<void> {
    await this.delete('syncQueue', id);
  }
}
