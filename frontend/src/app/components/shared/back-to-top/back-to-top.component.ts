import { Component, HostListener, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

/**
 * Componente "Volver arriba" que aparece cuando el usuario hace scroll hacia abajo.
 * Permite volver rápidamente al inicio de la página.
 *
 * @example
 * <app-back-to-top></app-back-to-top>
 */
@Component({
  selector: 'app-back-to-top',
  standalone: true,
  imports: [CommonModule],
  template: `
    <button
      *ngIf="showButton()"
      class="back-to-top"
      (click)="scrollToTop()"
      aria-label="Volver al inicio de la página"
      title="Volver arriba"
      type="button">
      <svg class="back-to-top__icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M5 12h14M12 5l7 7-7 7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
      <span class="back-to-top__label">Arriba</span>
    </button>
  `,
  styles: [`
    .back-to-top {
      position: fixed;
      bottom: var(--spacing-8);
      right: var(--spacing-6);
      z-index: var(--z-index-fixed);
      width: 56px;
      height: 56px;
      border-radius: var(--border-radius-full);
      background-color: var(--principal-color);
      color: var(--text-inverse);
      border: none;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: var(--spacing-1);
      box-shadow: var(--shadow-lg);
      transition: all var(--transition-medium);
      opacity: 0;
      transform: translateY(100px);
      pointer-events: none;

      &:hover {
        background-color: var(--principal-color-hover);
        transform: translateY(-4px);
        box-shadow: var(--shadow-xl);
      }

      &:focus-visible {
        outline: 3px solid var(--text-inverse);
        outline-offset: 2px;
      }

      &--visible {
        opacity: 1;
        transform: translateY(0);
        pointer-events: auto;
      }

      .back-to-top__icon {
        width: 20px;
        height: 20px;
      }

      .back-to-top__label {
        font-size: var(--font-size-extra-small);
        font-weight: var(--font-weight-semibold);
      }
    }

    @media (max-width: var(--breakpoint-mobile-max)) {
      .back-to-top {
        bottom: var(--spacing-6);
        right: var(--spacing-4);
        width: 48px;
        height: 48px;
      }
    }
  `]
})
export class BackToTopComponent {
  showButton = signal(false);

  @HostListener('window:scroll', [])
  onWindowScroll(): void {
    const scrollPosition = window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0;
    this.showButton.set(scrollPosition > 300);
  }

  scrollToTop(): void {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }
}
