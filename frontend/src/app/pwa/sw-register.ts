import { EnvironmentInjector, inject } from '@angular/core';
import { isPlatformBrowser, PLATFORM_ID } from '@angular/core';
import { ToastService } from '../core/services/toast.service';

const SW_URL = 'sw-custom.js';

export function registerPWAUpdates() {
  const toastService = inject(ToastService);
  const platformId = inject(PLATFORM_ID);
  const injector = inject(EnvironmentInjector);

  if (!isPlatformBrowser(platformId)) return;

  // Registrar service worker personalizado
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker
      .register(SW_URL, { scope: '/' })
      .then((registration) => {
        console.log('✅ Service Worker registrado:', registration.scope);

        // Escuchar actualizaciones del SW
        registration.addEventListener('updatefound', () => {
          const installingWorker = registration.installing;
          if (!installingWorker) return;

          installingWorker.addEventListener('statechange', () => {
            if (installingWorker.state === 'installed' && navigator.serviceWorker.controller) {
              // Nueva versión disponible
              const shouldReload = confirm(
                'Nueva versión de MapMyJourney disponible.\n\n¿Actualizar ahora?'
              );
              if (shouldReload) {
                window.location.reload();
              }
            }
          });
        });
      })
      .catch((err) => {
        console.warn('⚠️ No se pudo registrar Service Worker:', err);
      });
  }

  // Verificar actualizaciones cada 6 horas
  setInterval(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.getRegistration().then((reg) => {
        if (reg) reg.update();
      });
    }
  }, 6 * 60 * 60 * 1000);

  // Manejar instalación de PWA (beforeinstallprompt)
  let deferredPrompt: any = null;
  window.addEventListener('beforeinstallprompt', (e: any) => {
    e.preventDefault();
    deferredPrompt = e;
    toastService.info('📱 ¿Instalar MapMyJourney como app?', {
      duration: 5000,
      actionText: 'Instalar',
      onAction: () => {
        if (deferredPrompt) {
          deferredPrompt.prompt();
          deferredPrompt.userChoice.then((choiceResult: any) => {
            if (choiceResult.outcome === 'accepted') {
              toastService.success('✅ MapMyJourney instalado correctamente');
            }
            deferredPrompt = null;
          });
        }
      }
    });
  });
}
