import { EnvironmentInjector, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { PLATFORM_ID } from '@angular/core';
import { SwUpdate, VersionEvent } from '@angular/service-worker';
import { filter, map } from 'rxjs';
import { ToastService } from '../core/services/toast.service';

export function registerPWAUpdates() {
  const swUpdate = inject(SwUpdate);
  const toastService = inject(ToastService);
  const platformId = inject(PLATFORM_ID);
  const injector = inject(EnvironmentInjector);

  if (!isPlatformBrowser(platformId)) return;

  // Verificar actualizaciones cada 6 horas
  setInterval(() => {
    swUpdate.checkForUpdate().catch(err => {
      console.warn('No se pudo verificar actualizaciones PWA:', err);
    });
  }, 6 * 60 * 60 * 1000);

  // Notificar cuando hay una actualización disponible
  swUpdate.versionUpdates.pipe(
    filter((evt): evt is VersionEvent & { type: 'VERSION_READY' } => evt.type === 'VERSION_READY'),
    map(evt => `Nueva versión disponible: ${evt.latestVersion.hash.slice(0, 8)}`)
  ).subscribe((version) => {
    const shouldReload = confirm(`${version}\n\n¿Actualizar ahora?`);
    if (shouldReload) {
      swUpdate.activateUpdate().then(() => {
        window.location.reload();
      });
    }
  });

  // Manejar instalación de PWA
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
