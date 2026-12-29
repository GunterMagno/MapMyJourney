import { Component, Input, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

interface DocumentItem {
  id: string | number;
  name: string;
  type: string;
  uploadedBy: string;
  uploadedAt: Date | string;
  offline?: boolean;
  fileUrl?: string;
}

/**
 * Vista de galería del viaje.
 * Muestra documentos e imágenes del viaje en una cuadrícula responsiva.
 * Soporta visualización offline de documentos cacheados.
 *
 * @example
 * <app-trip-gallery-view [documents]="docs"></app-trip-gallery-view>
 */
@Component({
  selector: 'app-trip-gallery-view',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="trip-gallery-view">
      <h3 class="trip-gallery-view__title">📄 Documentos y Archivos</h3>

      <div class="trip-gallery-view__grid">
        @if (docs().length === 0) {
          <div class="trip-gallery-view__empty">
            <span class="trip-gallery-view__empty-icon">📁</span>
            <p class="trip-gallery-view__empty-text">No hay documentos aún</p>
          </div>
        } @else {
          @for (doc of docs(); track doc.id) {
            <article class="trip-gallery-view__item" [class.trip-gallery-view__item--offline]="doc.offline">
              <div class="trip-gallery-view__preview">
                <span class="trip-gallery-view__type-icon">{{ getTypeIcon(doc.type) }}</span>
              </div>
              <div class="trip-gallery-view__info">
                <h4 class="trip-gallery-view__name">{{ doc.name }}</h4>
                <p class="trip-gallery-view__meta">
                  {{ doc.uploadedBy }} • {{ formatDate(doc.uploadedAt) }}
                </p>
                <span class="trip-gallery-view__badge" [class.trip-gallery-view__badge--offline]="doc.offline">
                  {{ doc.offline ? '📱 Offline' : '☁️ Online' }}
                </span>
              </div>
              <button
                class="trip-gallery-view__action"
                (click)="openDocument(doc)"
                aria-label="Abrir {{ doc.name }}">
                📥
              </button>
            </article>
          }
        }
      </div>
    </div>
  `,
  styles: [`
    .trip-gallery-view {
      width: 100%;
    }

    .trip-gallery-view__title {
      font-size: var(--font-size-tittle-h4);
      color: var(--text-main);
      margin: 0 0 var(--spacing-4) 0;
      font-weight: var(--font-weight-semibold);
    }

    .trip-gallery-view__grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
      gap: var(--spacing-4);
    }

    .trip-gallery-view__item {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-2);
      padding: var(--spacing-3);
      background: var(--bg-surface);
      border: 1px solid var(--border-color);
      border-radius: var(--border-radius-small);
      transition: all var(--transition-fast);
      position: relative;
      overflow: hidden;
    }

    .trip-gallery-view__item:hover {
      border-color: var(--principal-color);
      box-shadow: var(--shadow-md);
      transform: translateY(-2px);
    }

    .trip-gallery-view__item--offline {
      border-left: 4px solid var(--quaternary-color);
    }

    .trip-gallery-view__preview {
      width: 100%;
      height: 120px;
      background: var(--bg-body);
      border-radius: var(--border-radius-small);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 32px;
      border: 1px dashed var(--border-light);
    }

    .trip-gallery-view__type-icon {
      opacity: 0.6;
    }

    .trip-gallery-view__info {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: var(--spacing-1);
    }

    .trip-gallery-view__name {
      margin: 0;
      font-size: var(--font-size-small);
      font-weight: var(--font-weight-semibold);
      color: var(--text-main);
      line-height: var(--line-height-tight);
    }

    .trip-gallery-view__meta {
      margin: 0;
      font-size: var(--font-size-extra-small);
      color: var(--text-secondary);
    }

    .trip-gallery-view__badge {
      display: inline-flex;
      align-items: center;
      gap: var(--spacing-1);
      font-size: var(--font-size-extra-small);
      font-weight: var(--font-weight-medium);
      padding: var(--spacing-1) var(--spacing-3);
      border-radius: var(--border-radius-full);
      background: var(--hover-bg);
      color: var(--text-secondary);
    }

    .trip-gallery-view__badge--offline {
      background: var(--quaternary-color-disabled);
      color: var(--quaternary-color);
    }

    .trip-gallery-view__action {
      background: var(--principal-color);
      color: var(--text-inverse);
      border: none;
      width: 36px;
      height: 36px;
      border-radius: var(--border-radius-small);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: var(--font-size-small);
      transition: all var(--transition-fast);
      position: absolute;
      top: var(--spacing-3);
      right: var(--spacing-3);
    }

    .trip-gallery-view__action:hover {
      background: var(--principal-color-hover);
    }

    .trip-gallery-view__empty {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: var(--spacing-3);
      padding: var(--spacing-8);
      color: var(--text-secondary);
    }

    .trip-gallery-view__empty-icon {
      font-size: 48px;
    }

    .trip-gallery-view__empty-text {
      margin: 0;
      font-size: var(--font-size-small);
    }

    @media (max-width: var(--breakpoint-mobile-max)) {
      .trip-gallery-view__grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class TripGalleryViewComponent {
  private docsSignal = signal<DocumentItem[]>([]);

  readonly docs = this.docsSignal;

  @Input() set documents(value: DocumentItem[] | undefined) {
    this.docsSignal.set(value || []);
  }
  get documents(): DocumentItem[] {
    return this.docsSignal();
  }

  getTypeIcon(type: string): string {
    const icons: Record<string, string> = {
      pdf: '📕',
      image: '🖼️',
      document: '📄',
      spreadsheet: '📊',
      receipt: '🧾',
      booking: '🎫',
      passport: '🛂',
      other: '📎'
    };
    return icons[type] || '📄';
  }

  formatDate(date: Date | string): string {
    if (!date) return '';
    return new Date(date).toLocaleDateString('es-ES', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  }

  openDocument(doc: DocumentItem): void {
    if (doc.fileUrl) {
      window.open(doc.fileUrl, '_blank');
    }
  }
}
