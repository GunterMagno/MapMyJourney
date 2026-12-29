import { Component, signal, OnInit, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { ToastComponent } from './components/shared/toast/toast';
import { LoadingComponent } from './components/shared/loading/loading';
import { BackToTopComponent } from './components/shared/back-to-top/back-to-top.component';
import { NetworkIndicatorComponent } from './components/shared/network-indicator/network-indicator.component';
import { AuthService } from './services/auth.service';
import { SyncQueueService } from './core/services/sync-queue.service';
import { ToastService } from './core/services/toast.service';
import { registerPWAUpdates } from './pwa/sw-register';

/**
 * Root component.
 * Includes global components (Toast, Loading), verifies token y registra PWA.
 */
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, ToastComponent, LoadingComponent, BackToTopComponent, NetworkIndicatorComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class AppComponent implements OnInit {
  protected readonly title = signal('frontend');
  private authService = inject(AuthService);
  private syncQueue = inject(SyncQueueService);
  private toastService = inject(ToastService);
  private platformId = inject(PLATFORM_ID);

  ngOnInit(): void {
    // Inicializar PWA (solo en navegador)
    if (isPlatformBrowser(this.platformId)) {
      registerPWAUpdates(this.toastService);
      // Iniciar escucha de reconexión para sincronizar cola offline
      this.syncQueue.startOnlineListener();
    }

    // Verify token in background (non-blocking)
    if (this.authService.hasValidToken()) {
      this.authService.verifyToken().subscribe({
        next: () => console.log('✓ Session verified'),
        error: (err) => console.warn('⚠ Session verification failed:', err)
      });
    }
  }
}
