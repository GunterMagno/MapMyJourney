import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NetworkStatusService } from '../../../core/services/network-status.service';

/**
 * Indicador visual de estado de conectividad de red.
 * Muestra un banner cuando el usuario está sin conexión.
 *
 * @example
 * <app-network-indicator></app-network-indicator>
 */
@Component({
  selector: 'app-network-indicator',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div
      *ngIf="!networkStatus.currentStatus"
      class="network-indicator network-indicator--offline"
      role="status"
      aria-label="Sin conexión a Internet">
      <span class="network-indicator__icon">☁️</span>
      <span class="network-indicator__message">
        Sin conexión a Internet. Algunos cambios se guardarán localmente.
      </span>
    </div>

    <div
      *ngIf="networkStatus.currentStatus && wasOffline()"
      class="network-indicator network-indicator--online"
      role="status"
      aria-label="Conexión restaurada"
      (click)="dismissOnline()">
      <span class="network-indicator__icon">✓</span>
      <span class="network-indicator__message">Conexión restaurada</span>
      <button class="network-indicator__dismiss" (click)="dismissOnline()">×</button>
    </div>
  `,
  styles: [`
    .network-indicator {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      z-index: var(--z-index-modal-backdrop);
      padding: var(--spacing-2) var(--spacing-4);
      display: flex;
      align-items: center;
      justify-content: center;
      gap: var(--spacing-2);
      font-size: var(--font-size-extra-small);
      font-weight: var(--font-weight-medium);
      animation: slideDown 0.3s ease-out;
    }

    .network-indicator--offline {
      background-color: var(--principal-color);
      color: var(--text-inverse);
      box-shadow: var(--shadow-md);
    }

    .network-indicator--online {
      background-color: var(--quaternary-color);
      color: var(--text-inverse);
      box-shadow: var(--shadow-md);
    }

    .network-indicator__icon {
      font-size: var(--font-size-small);
    }

    .network-indicator__message {
      flex: 1;
      text-align: center;
    }

    .network-indicator__dismiss {
      background: none;
      border: none;
      color: inherit;
      cursor: pointer;
      font-size: var(--font-size-medium);
      padding: 0 var(--spacing-2);
    }

    .network-indicator__dismiss:hover {
      opacity: 0.8;
    }

    @keyframes slideDown {
      from {
        transform: translateY(-100%);
        opacity: 0;
      }
      to {
        transform: translateY(0);
        opacity: 1;
      }
    }
  `]
})
export class NetworkIndicatorComponent {
  networkStatus = inject(NetworkStatusService);
  private wasOffline = false;

  dismissOnline(): void {
    this.wasOffline = false;
  }

  // Track if we were previously offline to show "restored" message
  constructor() {
    this.networkStatus.isOnline.subscribe(online => {
      if (!online) {
        this.wasOffline = true;
      }
    });
  }
}
