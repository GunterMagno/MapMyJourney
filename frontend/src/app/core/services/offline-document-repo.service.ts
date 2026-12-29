import { Injectable, inject } from '@angular/core';
import { IndexedDBService } from './indexed-db.service';
import { Document } from '../models';

export interface StoredDocument extends Document {
  cachedData?: string; // base64 or blob URL for offline viewing
  cachedAt?: number;
}

/**
 * Repositorio offline para documentos usando IndexedDB.
 * Soporta caché de blobs (base64) para visualización offline de archivos adjuntos.
 */
@Injectable({
  providedIn: 'root'
})
export class OfflineDocumentRepo {
  private db = inject(IndexedDBService);

  async saveDocument(doc: StoredDocument): Promise<void> {
    await this.db.put('documents', doc);
  }

  async saveDocuments(docs: StoredDocument[]): Promise<void> {
    for (const doc of docs) {
      await this.saveDocument(doc);
    }
  }

  async getDocument(id: string | number): Promise<StoredDocument | undefined> {
    return this.db.get<StoredDocument>('documents', id);
  }

  async getDocumentsByTrip(tripId: string | number): Promise<StoredDocument[]> {
    return this.db.getAllByIndex<StoredDocument>('documents', 'tripId', tripId);
  }

  async getAllDocuments(): Promise<StoredDocument[]> {
    return this.db.getAll<StoredDocument>('documents');
  }

  async deleteDocument(id: string | number): Promise<void> {
    await this.db.delete('documents', id);
  }

  /** Guarda el contenido binario de un documento (base64) para acceso offline. */
  async cacheDocumentBlob(docId: string | number, base64Data: string, mimeType: string): Promise<void> {
    const doc = await this.getDocument(docId);
    if (doc) {
      await this.db.put('documents', {
        ...doc,
        cachedData: base64Data,
        cachedMimeType: mimeType,
        cachedAt: Date.now()
      } as StoredDocument & { cachedData?: string; cachedMimeType?: string; cachedAt?: number });
    }
  }

  /** Obtiene la URL de datos (data URL) para ver un documento offline. */
  async getDocumentDataUrl(docId: string | number): Promise<string | undefined> {
    const doc = await this.getDocument(docId);
    if (doc?.cachedData && doc.cachedMimeType) {
      return `data:${doc.cachedMimeType};base64,${doc.cachedData}`;
    }
    return undefined;
  }
}
