import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

/**
 * ThemeService - Tema claro único (modo oscuro eliminado)
 *
 * El proyecto ahora usa solo tema claro. Este servicio se mantiene
 * para compatibilidad con código que aún lo inyecta, pero ya no
 * alterna entre claro y oscuro.
 */
@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private readonly THEME_KEY = 'mapmyjourney_theme';

  private themeSubject = new BehaviorSubject<'light'>('light');
  public theme$ = this.themeSubject.asObservable();

  constructor() {
    this.initializeTheme();
  }

  initializeTheme(): void {
    // Siempre tema claro
    this.themeSubject.next('light');
    if (typeof window !== 'undefined') {
      localStorage.setItem(this.THEME_KEY, 'light');
      document.documentElement.removeAttribute('data-theme');
      document.documentElement.classList.remove('dark-mode');
    }
  }

  getCurrentTheme(): 'light' {
    return this.themeSubject.value;
  }

  isDarkModeActive(): boolean {
    return false;
  }

  toggleTheme(): void {
    // No-op: no hay modo oscuro
  }

  setTheme(theme: 'light'): void {
    // No-op: solo tema claro
  }
}
