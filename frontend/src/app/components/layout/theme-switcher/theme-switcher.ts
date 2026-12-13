import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

/**
 * ThemeSwitcher Component - Modo oscuro eliminado
 *
 * El proyecto usa solo tema claro. Este componente se mantiene
 * desactivado para compatibilidad con cualquier código que lo
 * importe, pero no realiza ninguna acción.
 */
@Component({
  selector: 'app-theme-switcher',
  standalone: true,
  imports: [CommonModule],
  template: '',
  styles: []
})
export class ThemeSwitcherComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  constructor() {}

  ngOnInit(): void {
    // No-op: no hay modo oscuro
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
