import { ApplicationConfig, EnvironmentInjector, provideBrowserGlobalErrorListeners, inject, PLATFORM_ID } from '@angular/core';
import { provideRouter, withPreloading, PreloadAllModules } from '@angular/router';
import { provideAnimations } from '@angular/platform-browser/animations';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { isPlatformBrowser } from '@angular/common';

import { routes } from './app.routes';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { authInterceptor, errorInterceptor, loadingInterceptor } from './core/interceptors';
import { registerPWAUpdates } from './pwa/sw-register';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      routes,
      withPreloading(PreloadAllModules)
    ),
    provideClientHydration(withEventReplay()),
    provideAnimations(),
    provideHttpClient(
      withInterceptors([
        authInterceptor,
        errorInterceptor,
        loadingInterceptor
      ])
    ),
    // Registro de actualizaciones PWA
    {
      provide: EnvironmentInjector,
      useFactory: () => {
        const injector = inject(EnvironmentInjector);
        const platformId = inject(PLATFORM_ID);
        if (isPlatformBrowser(platformId)) {
          registerPWAUpdates();
        }
        return injector;
      }
    }
  ]
};
