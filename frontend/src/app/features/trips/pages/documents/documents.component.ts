import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { DataPersistenceService } from '../../../../services/data-persistence.service';
import { ToastService } from '../../../../core/services/toast.service';
import { HeaderComponent } from '../../../../components/layout/header/header';
import { FooterComponent } from '../../../../components/layout/footer/footer';

export interface DocumentItem {
  id: string;
  tripId: string;
  name: string;
  content: string; // base64 o texto
  type: string; // mime type
  size: number;
  createdAt: string;
}

@Component({
  selector: 'app-documents',
  standalone: true,
  imports: [CommonModule, FormsModule, HeaderComponent, FooterComponent],
  template: `
    <div class="documents-page">
      <app-header></app-header>

      <main class="documents-main">
        <section class="documents-section">
          <h1 class="documents-title">📄 Documentos del Viaje</h1>

          <!-- Subir documento -->
          <div class="documents-upload-card">
            <h2 class="documents-card-title">Subir Documento</h2>
            <form class="documents-upload-form" (ngSubmit)="uploadDocument()">
              <div class="documents-form-group">
                <label class="documents-form-label">Nombre del documento *</label>
                <input
                  type="text"
                  class="documents-form-input"
                  [(ngModel)]="newDocName"
                  name="docName"
                  placeholder="Ej: Pasaporte, Reservas, Itinerario PDF"
                  required
                />
              </div>

              <div class="documents-form-group">
                <label class="documents-form-label">Archivo *</label>
                <input
                  type="file"
                  class="documents-form-file"
                  (change)="onFileSelected($event)"
                  required
                />
                <span *ngIf="selectedFile" class="documents-selected-file">
                  📎 {{ selectedFile.name }}
                </span>
              </div>

              <button
                type="submit"
                class="documents-btn-upload"
                [disabled]="!newDocName.trim() || !selectedFile"
              >
                Subir Documento
              </button>
            </form>
          </div>

          <!-- Lista de documentos -->
          <h2 class="documents-section-title">Mis Documentos</h2>

          <div class="documents-list" *ngIf="documents.length > 0; else noDocuments">
            <div *ngFor="let doc of documents" class="documents-item">
              <div class="documents-item__info">
                <span class="documents-item__icon">📄</span>
                <span class="documents-item__name">{{ doc.name }}</span>
                <span class="documents-item__size">{{ formatSize(doc.size) }} · {{ doc.type }}</span>
              </div>
              <div class="documents-item__actions">
                <button
                  class="documents-btn-download"
                  (click)="downloadDocument(doc)"
                  title="Descargar"
                >
                  ⬇️
                </button>
                <button
                  class="documents-btn-delete"
                  (click)="deleteDocument(doc.id)"
                  title="Eliminar"
                >
                  🗑️
                </button>
              </div>
            </div>
          </div>

          <ng-template #noDocuments>
            <div class="no-documents">
              <p>No hay documentos aún. Sube tu primer archivo.</p>
            </div>
          </ng-template>
        </section>
      </main>

      <app-footer></app-footer>
    </div>
  `,
  styles: [`
    .documents-page {
      min-height: 100vh;
      background-color: var(--bg-body);
      font-family: var(--font-tertiary);
    }

    .documents-main {
      max-width: 800px;
      margin: 0 auto;
      padding: var(--spacing-8) var(--spacing-4);
    }

    .documents-section {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-8);
    }

    .documents-title {
      font-size: var(--font-size-tittle-h2);
      color: var(--text-main);
      margin-bottom: var(--spacing-4);
      font-family: var(--font-primary);
    }

    .documents-upload-card {
      background: var(--bg-card);
      border: 1px solid var(--border-color);
      border-radius: var(--border-radius-medium);
      padding: var(--spacing-8);
      box-shadow: var(--shadow-md);
      margin-bottom: var(--spacing-8);
    }

    .documents-card-title {
      font-size: var(--font-size-tittle-h4);
      color: var(--text-main);
      margin: 0 0 var(--spacing-6) 0;
    }

    .documents-upload-form {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-6);
    }

    .documents-form-group {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-2);
    }

    .documents-form-label {
      font-size: var(--font-size-medium);
      font-weight: var(--font-weight-semibold);
      color: var(--text-main);
    }

    .documents-form-input {
      min-height: 44px;
      padding: var(--spacing-3);
      border: 1px solid var(--border-color);
      border-radius: var(--border-radius-small);
      font-size: var(--font-size-medium);
      font-family: var(--font-tertiary);
      color: var(--text-main);
      background: var(--bg-body);
    }

    .documents-form-input:focus {
      outline: none;
      border-color: var(--principal-color);
      box-shadow: 0 0 0 3px rgba(239, 71, 111, 0.1);
    }

    .documents-form-file {
      min-height: 44px;
      padding: var(--spacing-3);
      border: 1px solid var(--border-color);
      border-radius: var(--border-radius-small);
      font-size: var(--font-size-medium);
      color: var(--text-main);
      background: var(--bg-body);
    }

    .documents-selected-file {
      font-size: var(--font-size-small);
      color: var(--text-secondary);
      margin-top: var(--spacing-2);
      display: flex;
      align-items: center;
      gap: var(--spacing-2);
    }

    .documents-btn-upload {
      min-height: 48px;
      padding: var(--spacing-4) var(--spacing-8);
      border: none;
      border-radius: var(--border-radius-small);
      background: var(--principal-color);
      color: var(--text-inverse);
      font-size: var(--font-size-medium);
      font-weight: var(--font-weight-semibold);
      cursor: pointer;
      transition: all var(--transition-fast);
      align-self: flex-start;
    }

    .documents-btn-upload:hover:not(:disabled) {
      background: var(--principal-color-hover);
      transform: translateY(-2px);
    }

    .documents-btn-upload:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .documents-section-title {
      font-size: var(--font-size-tittle-h4);
      color: var(--text-main);
      margin-bottom: var(--spacing-4);
    }

    .documents-list {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-3);
    }

    .documents-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: var(--spacing-4);
      background: var(--bg-card);
      border: 1px solid var(--border-color);
      border-radius: var(--border-radius-medium);
      box-shadow: var(--shadow-sm);
    }

    .documents-item__info {
      display: flex;
      align-items: center;
      gap: var(--spacing-3);
      flex: 1;
    }

    .documents-item__icon {
      font-size: 1.5rem;
    }

    .documents-item__name {
      font-size: var(--font-size-medium);
      font-weight: var(--font-weight-medium);
      color: var(--text-main);
    }

    .documents-item__size {
      font-size: var(--font-size-extra-small);
      color: var(--text-secondary);
    }

    .documents-item__actions {
      display: flex;
      gap: var(--spacing-2);
    }

    .documents-btn-download,
    .documents-btn-delete {
      background: none;
      border: none;
      border-radius: var(--border-radius-small);
      width: 36px;
      height: 36px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.2rem;
      transition: all var(--transition-fast);
    }

    .documents-btn-download:hover {
      background: var(--quaternary-color);
      color: var(--text-inverse);
    }

    .documents-btn-delete:hover {
      background: var(--error-color);
      color: var(--text-inverse);
    }

    .no-documents {
      text-align: center;
      padding: var(--spacing-12);
      color: var(--text-secondary);
    }

    @media (max-width: 640px) {
      .documents-main {
        padding: var(--spacing-6) var(--spacing-3);
      }

      .documents-upload-card {
        padding: var(--spacing-6);
      }

      .documents-item {
        flex-direction: column;
        gap: var(--spacing-3);
        align-items: flex-start;
      }

      .documents-item__actions {
        align-self: flex-end;
      }
    }
  `]
})
export class DocumentsComponent implements OnInit {
  private persistence = inject(DataPersistenceService);
  private toastService = inject(ToastService);
  private route = inject(ActivatedRoute);

  documents: DocumentItem[] = [];
  newDocName: string = '';
  selectedFile: File | null = null;

  ngOnInit(): void {
    const tripId = this.route.parent?.snapshot.paramMap.get('id') || '';
    this.loadDocuments(tripId);
  }

  loadDocuments(tripId: string): void {
    const all = this.persistence.getDocuments() || [];
    this.documents = all.filter((d: any) => d.tripId === tripId);
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files?.length) {
      this.selectedFile = input.files[0];
    }
  }

  uploadDocument(): void {
    if (!this.newDocName.trim() || !this.selectedFile) return;

    const reader = new FileReader();
    reader.onload = () => {
      const content = reader.result as string;
      const user = this.persistence.getCurrentUser();

      const doc: DocumentItem = {
        id: 'doc-' + Date.now(),
        tripId: this.route.parent?.snapshot.paramMap.get('id') || '',
        name: this.newDocName.trim(),
        content: content,
        type: this.selectedFile!.type,
        size: this.selectedFile!.size,
        createdAt: new Date().toISOString()
      };

      this.persistence.addDocument(doc);
      this.toastService.success('Documento subido correctamente');

      this.newDocName = '';
      this.selectedFile = null;
      const input = document.querySelector('input[type="file"]') as HTMLInputElement;
      if (input) input.value = '';

      const tripId = this.route.parent?.snapshot.paramMap.get('id') || '';
      this.loadDocuments(tripId);
    };
    reader.readAsDataURL(this.selectedFile);
  }

  downloadDocument(doc: DocumentItem): void {
    const link = document.createElement('a');
    link.href = doc.content;
    link.download = doc.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    this.toastService.success('Descargando ' + doc.name);
  }

  deleteDocument(id: string): void {
    if (!confirm('¿Eliminar este documento?')) return;
    this.persistence.deleteDocument(id);
    const tripId = this.route.parent?.snapshot.paramMap.get('id') || '';
    this.loadDocuments(tripId);
    this.toastService.success('Documento eliminado');
  }

  formatSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }
}
