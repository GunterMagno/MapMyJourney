import { Injectable, inject } from '@angular/core';
import { IndexedDBService } from './indexed-db.service';
import { Document } from '../models';

export interface StoredDocument extends Document {
  cachedData?: string; // base64 or blob URL for offline viewing
  cachedAt?: number;
}

/**
 * Repositorio offline para documentos usando IndexedDB.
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
}
