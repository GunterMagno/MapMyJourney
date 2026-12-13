import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { TripService } from '../../../../services/trip.service';
import { ToastService } from '../../../../core/services/toast.service';

@Component({
  selector: 'app-share',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="share-page">
      <main class="share-main">
        <section class="share-section">
          <h1 class="share-title">🔗 Compartir Viaje</h1>

          <div class="share-card">
            <div class="share-trip-info">
              <h2 class="share-trip-title">{{ trip.title }}</h2>
              <p class="share-trip-destination">{{ trip.destination }}</p>
              <p class="share-trip-dates">
                {{ trip.startDate | date:'dd/MM/yyyy' }} - {{ trip.endDate | date:'dd/MM/yyyy' }}
              </p>
            </div>

            <div class="share-code-group">
              <label class="share-code-label">Código para compartir:</label>
              <div class="share-code-input-wrapper">
                <input
                  type="text"
                  class="share-code-input"
                  [value]="shareCode"
                  readonly
                />
                <button
                  class="share-btn-copy"
                  (click)="copyCode()"
                  [title]="copied ? '¡Copiado!' : 'Copiar código'"
                >
                  {{ copied ? '✓ Copiado' : '📋 Copiar' }}
                </button>
              </div>
              <p class="share-code-hint">
                Envía este código a tus amigos para que se unan al viaje
              </p>

              <div class="share-links">
                <p class="share-link-label">O copia este enlace:</p>
                <input
                  type="text"
                  class="share-link-input"
                  [value]="shareUrl"
                  readonly
                />
                <button
                  class="share-btn-copy"
                  (click)="copyUrl()"
                  [title]="copiedUrl ? '¡Enlace copiado!' : 'Copiar enlace'"
                >
                  {{ copiedUrl ? '✓ Copiado' : '📋 Copiar' }}
                </button>
              </div>
            </div>

            <div class="share-actions">
              <button class="share-btn share-btn--primary" (click)="goToTrip()">
                Ir al Viaje
              </button>
              <button class="share-btn share-btn--secondary" (click)="goToTrips()">
                Mis Viajes
              </button>
            </div>
          </div>
        }

        <section class="join-section">
          <h2 class="share-title">➕ Unirse a un Viaje</h2>
          <div class="join-card">
            <form class="join-form" (ngSubmit)="joinTrip()">
              <input
                type="text"
                class="share-code-input"
                placeholder="Ingresa el código del viaje (ej: MMJ-ABC123)"
                [(ngModel)]="joinCode"
                name="joinCode"
                maxlength="12"
              />
              <button
                type="submit"
                class="share-btn share-btn--primary"
                [disabled]="!joinCode"
              >
                Unirse al Viaje
              </button>
            </form>
          </div>
        </section>
      </section>
      </main>
    </div>
  `,
  styles: [`
    .share-page {
      min-height: 100vh;
      background-color: var(--bg-body);
    }

    .share-main {
      max-width: 800px;
      margin: 0 auto;
      padding: var(--spacing-8) var(--spacing-4);
    }

    .share-section {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-8);
    }

    .share-title {
      font-size: var(--font-size-tittle-h2);
      color: var(--text-main);
      margin-bottom: var(--spacing-4);
      font-family: var(--font-primary);
    }

    .share-card {
      background: var(--bg-card);
      border: 1px solid var(--border-color);
      border-radius: var(--border-radius-medium);
      padding: var(--spacing-8);
      box-shadow: var(--shadow-md);
    }

    .share-trip-info {
      margin-bottom: var(--spacing-6);
    }

    .share-trip-title {
      font-size: var(--font-size-tittle-h3);
      color: var(--text-main);
      margin: 0 0 var(--spacing-2) 0;
    }

    .share-trip-destination {
      color: var(--principal-color);
      font-weight: var(--font-weight-semibold);
      margin: 0 0 var(--spacing-2) 0;
    }

    .share-trip-dates {
      color: var(--text-secondary);
      margin: 0;
      font-size: var(--font-size-small);
    }

    .share-code-group {
      margin-bottom: var(--spacing-6);
    }

    .share-code-label {
      display: block;
      font-size: var(--font-size-medium);
      font-weight: var(--font-weight-semibold);
      color: var(--text-main);
      margin-bottom: var(--spacing-3);
    }

    .share-code-input-wrapper {
      display: flex;
      gap: var(--spacing-3);
      margin-bottom: var(--spacing-3);
    }

    .share-code-input {
      flex: 1;
      min-height: 44px;
      padding: var(--spacing-3);
      border: 1px solid var(--border-color);
      border-radius: var(--border-radius-small);
      font-size: var(--font-size-medium);
      font-family: var(--font-tertiary);
      color: var(--text-main);
      background: var(--bg-body);
    }

    .share-btn-copy {
      min-height: 44px;
      padding: 0 var(--spacing-6);
      border: none;
      border-radius: var(--border-radius-small);
      background: var(--principal-color);
      color: var(--text-inverse);
      font-weight: var(--font-weight-semibold);
      cursor: pointer;
      transition: all var(--transition-fast);
    }

    .share-btn-copy:hover:not(:disabled) {
      background: var(--principal-color-hover);
      transform: translateY(-2px);
    }

    .share-code-hint {
      color: var(--text-secondary);
      font-size: var(--font-size-small);
      margin: 0;
    }

    .share-links {
      margin-top: var(--spacing-6);
      padding-top: var(--spacing-6);
      border-top: 1px solid var(--border-color);
    }

    .share-link-label {
      display: block;
      font-size: var(--font-size-medium);
      font-weight: var(--font-weight-semibold);
      color: var(--text-main);
      margin-bottom: var(--spacing-3);
    }

    .share-link-input {
      flex: 1;
      min-height: 44px;
      padding: var(--spacing-3);
      border: 1px solid var(--border-color);
      border-radius: var(--border-radius-small);
      font-size: var(--font-size-small);
      font-family: var(--font-tertiary);
      color: var(--text-main);
      background: var(--bg-body);
    }

    .share-actions {
      display: flex;
      gap: var(--spacing-4);
      margin-top: var(--spacing-6);
    }

    .share-btn {
      min-height: 44px;
      padding: var(--spacing-3) var(--spacing-6);
      border: none;
      border-radius: var(--border-radius-small);
      font-size: var(--font-size-medium);
      font-weight: var(--font-weight-semibold);
      cursor: pointer;
      transition: all var(--transition-fast);
    }

    .share-btn--primary {
      background: var(--principal-color);
      color: var(--text-inverse);
      flex: 1;
    }

    .share-btn--primary:hover {
      background: var(--principal-color-hover);
      transform: translateY(-2px);
    }

    .share-btn--secondary {
      background: var(--bg-surface);
      color: var(--text-main);
      border: 1px solid var(--border-color);
      flex: 1;
    }

    .share-btn--secondary:hover {
      background: var(--hover-bg);
    }

    .share-empty {
      text-align: center;
      padding: var(--spacing-12);
      color: var(--text-secondary);
    }

    /* Join Section */
    .join-section {
      border-top: 1px solid var(--border-color);
      padding-top: var(--spacing-8);
    }

    .join-card {
      background: var(--bg-surface);
      border: 1px solid var(--border-color);
      border-radius: var(--border-radius-medium);
      padding: var(--spacing-8);
    }

    .join-form {
      display: flex;
      gap: var(--spacing-3);
    }

    .join-form input {
      flex: 1;
    }

    .share-btn {
      min-height: 44px;
      padding: var(--spacing-3) var(--spacing-6);
      border: none;
      border-radius: var(--border-radius-small);
      font-size: var(--font-size-medium);
      font-weight: var(--font-weight-semibold);
      cursor: pointer;
      transition: all var(--transition-fast);
    }

    .share-btn--primary {
      background: var(--principal-color);
      color: var(--text-inverse);
      flex: 1;
    }

    .share-btn--primary:hover {
      background: var(--principal-color-hover);
      transform: translateY(-2px);
    }

    .share-btn--secondary {
      background: var(--bg-surface);
      color: var(--text-main);
      border: 1px solid var(--border-color);
      flex: 1;
    }

    .share-btn--secondary:hover {
      background: var(--hover-bg);
    }

    .share-empty {
      text-align: center;
      padding: var(--spacing-12);
      color: var(--text-secondary);
    }

    @media (max-width: 640px) {
      .share-main {
        padding: var(--spacing-6) var(--spacing-3);
      }

      .share-card {
        padding: var(--spacing-6);
      }

      .share-code-input-wrapper {
        flex-direction: column;
      }

      .share-btn-copy {
        width: 100%;
      }

      .share-links {
        padding-top: var(--spacing-4);
      }

      .share-link-input {
        width: 100%;
        margin-bottom: var(--spacing-3);
      }

      .share-actions {
        flex-direction: column;
      }

      .join-form {
        flex-direction: column;
      }
    }
  `]
})
export class ShareComponent implements OnInit {
  private tripService = inject(TripService);
  private toastService = inject(ToastService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  trip: any = null;
  shareCode: string = '';
  joinCode: string = '';
  copied = false;
  copiedUrl = false;

  ngOnInit(): void {
    const tripId = this.route.parent?.snapshot.paramMap.get('id');
    if (tripId) {
      this.tripService.getTripById(parseInt(tripId)).subscribe({
        next: (trip: any) => {
          this.trip = trip;
          this.generateShareCode(trip.id);
        },
        error: () => {
          this.toastService.error('Error al cargar el viaje');
        }
      });
    }
  }

  generateShareCode(tripId: number): void {
    this.tripService.shareTrip(tripId).subscribe({
      next: (code: string) => {
        this.shareCode = code;
      },
      error: (err) => {
        console.error('Error generating share code:', err);
        this.toastService.error('Error al generar código de compartir');
      }
    });
  }

  get shareUrl(): string {
    return window.location.origin + '/shared/' + this.shareCode;
  }

  copyCode(): void {
    navigator.clipboard.writeText(this.shareCode).then(() => {
      this.copied = true;
      this.toastService.success('Código copiado al portapapeles');
      setTimeout(() => this.copied = false, 2000);
    });
  }

  copyUrl(): void {
    navigator.clipboard.writeText(this.shareUrl).then(() => {
      this.copiedUrl = true;
      this.toastService.success('Enlace copiado al portapapeles');
      setTimeout(() => this.copiedUrl = false, 2000);
    });
  }

  joinTrip(): void {
    if (!this.joinCode) return;

    this.tripService.getSharedTrip(this.joinCode).subscribe({
      next: (trip: any) => {
        this.toastService.success('¡Te has unido al viaje: ' + trip.title);
        this.router.navigate(['/trips', trip.id]);
      },
      error: (err) => {
        this.toastService.error(err.message || 'Código no válido');
      }
    });
  }

  goToTrip(): void {
    if (this.trip) {
      this.router.navigate(['/trips', this.trip.id]);
    }
  }

  goToTrips(): void {
    this.router.navigate(['/trips']);
  }
}
