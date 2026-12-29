import { EventType, register } from 'angular/service-worker';

register('ngsw-worker.js', {
  enabled: true,
  registrationStrategy: 'registerImmediately'
});

console.log('🔧 Service Worker registrado para MapMyJourney PWA');
