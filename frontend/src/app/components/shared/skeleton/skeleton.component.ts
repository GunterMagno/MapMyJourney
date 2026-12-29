import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

/**
 * Componente de esqueleto de carga (skeleton) para mostrar estados de carga
 * mientras se recuperan datos del servidor.
 *
 * Mejora la percepción de rendimiento al mostrar placeholders animados
 * en lugar de pantallas en blanco.
 *
 * @example
 * <app-skeleton type="text" width="60%"></app-skeleton>
 * <app-skeleton type="avatar"></app-skeleton>
 * <app-skeleton type="button" width="200px"></app-skeleton>
 */
@Component({
  selector: 'app-skeleton',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="skeleton"
         [class.skeleton--text]="type === 'text'"
         [class.skeleton--avatar]="type === 'avatar'"
         [class.skeleton--button]="type === 'button'"
         [class.skeleton--circle]="type === 'circle'"
         [class.skeleton--rect]="type === 'rect'"
         [style.width.%]="width ? toNumber(width) : null"
         [style.width.px]="width && !width.includes('%') ? toNumber(width) : null"
         [style.height]="height || (type === 'avatar' ? '48px' : type === 'circle' ? '48px' : '16px')"
         [style.border-radius]="borderRadius || '4px'">
    </div>
  `,
  styles: [`
    .skeleton {
      background: linear-gradient(
        90deg,
        var(--bg-surface) 0%,
        var(--hover-bg) 50%,
        var(--bg-surface) 100%
      );
      background-size: 200% 100%;
      animation: skeleton-pulse 1.5s ease-in-out infinite;
      border-radius: var(--border-radius-small);
      opacity: 0.7;
    }

    @keyframes skeleton-pulse {
      0% { background-position: 200% 0; }
      100% { background-position: -200% 0; }
    }

    .skeleton--avatar {
      border-radius: var(--border-radius-full);
      width: 48px;
      height: 48px;
    }

    .skeleton--circle {
      border-radius: var(--border-radius-full);
    }

    .skeleton--button {
      border-radius: var(--border-radius-small);
    }

    .skeleton--text {
      height: 16px;
      margin-bottom: var(--spacing-2);
    }

    .skeleton--text.skeleton--text:last-child {
      margin-bottom: 0;
      width: 60%;
    }
  `]
})
export class SkeletonComponent {
  @Input() type: 'text' | 'avatar' | 'button' | 'circle' | 'rect' = 'text';
  @Input() width?: string;
  @Input() height?: string;
  @Input() borderRadius?: string;

  toNumber(val: string): number {
    return Number(val);
  }
}
