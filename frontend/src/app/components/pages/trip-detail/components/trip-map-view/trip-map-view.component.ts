import { Component, Input, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Trip } from '../../../../../core/models';

interface Activity {
  icon: string;
  title: string;
  time: string;
  location: string;
  lat?: number;
  lng?: number;
}

@Component({
  selector: 'app-trip-map-view',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="trip-map-view" #mapContainer>
      <div class="trip-map-view__placeholder" *ngIf="!mapInitialized">
        <div class="trip-map-view__icon">🗺️</div>
        <h3 class="trip-map-view__title">Mapa del Viaje</h3>
        <p class="trip-map-view__subtitle">
          {{ trip?.destination || 'Destino' }}
        </p>
        <button class="trip-map-view__load-btn" (click)="initMap()">
          Cargar mapa
        </button>
      </div>
      <div id="trip-map" class="trip-map__canvas" *ngIf="mapInitialized"></div>
    </div>
  `,
  styles: [`
    .trip-map-view {
      width: 100%;
      height: 400px;
      border-radius: var(--border-radius-medium);
      overflow: hidden;
      background: var(--bg-surface);
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
    }

    .trip-map__canvas {
      width: 100%;
      height: 100%;
    }

    .trip-map-view__placeholder {
      width: 100%;
      height: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: var(--spacing-3);
      color: var(--text-secondary);
    }

    .trip-map-view__icon {
      font-size: 48px;
    }

    .trip-map-view__title {
      margin: 0;
      font-size: var(--font-size-tittle-h4);
      color: var(--text-main);
    }

    .trip-map-view__subtitle {
      margin: 0;
      font-size: var(--font-size-small);
      color: var(--text-secondary);
    }

    .trip-map-view__load-btn {
      background: var(--principal-color);
      color: var(--text-inverse);
      border: none;
      padding: var(--spacing-2) var(--spacing-5);
      border-radius: var(--border-radius-full);
      font-weight: var(--font-weight-semibold);
      cursor: pointer;
      transition: all var(--transition-fast);
    }

    .trip-map-view__load-btn:hover {
      background: var(--principal-color-hover);
    }
  `]
})
export class TripMapViewComponent implements OnInit, OnDestroy {
  @Input() trip?: Trip;
  @Input() activities: Activity[] = [];

  private map: any = null;
  private markers: any[] = [];
  mapInitialized = false;

  ngOnInit(): void {}

  ngOnDestroy(): void {
    if (this.map) {
      this.map.remove();
    }
  }

  async initMap(): Promise<void> {
    if (this.mapInitialized) return;
    try {
      const L = await import('leaflet');
      this.map = L.map('trip-map', {
        center: [48.8566, 2.3522],
        zoom: 13,
        zoomControl: true
      });
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19
      }).addTo(this.map);
      this.activities.forEach((activity, index) => {
        const offset = (index - this.activities.length / 2) * 0.005;
        const marker = L.marker([48.8566 + offset, 2.3522 + offset * 0.5])
          .addTo(this.map)
          .bindPopup(`<b>${activity.title}</b><br>${activity.time} • ${activity.location}`);
        this.markers.push(marker);
      });
      this.mapInitialized = true;
    } catch (err) {
      console.error('Error cargando Leaflet:', err);
    }
  }
}
