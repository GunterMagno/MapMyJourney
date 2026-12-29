import { Component, OnInit, OnDestroy, inject, ChangeDetectionStrategy, signal, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { HeaderComponent } from '../../layout/header/header';
import { FooterComponent } from '../../layout/footer/footer';
import { SkeletonComponent } from '../../shared/skeleton/skeleton.component';

// Stores y modelos
import { TripStore, ExpenseStore } from '../../../core/store';
import { Trip, TripDetail, ExpenseWithDetails } from '../../../core/models';
import { DateFormatService } from '../../../core/services/date-format.service';
import { OfflineDataService } from '../../../core/services/offline-data.service';
import { NetworkStatusService } from '../../../core/services/network-status.service';
import { ToastService } from '../../../core/services/toast.service';

// Vistas de perspectiva
import { TripMapViewComponent } from './components/trip-map-view/trip-map-view.component';
import { TripGalleryViewComponent } from './components/trip-gallery-view/trip-gallery-view.component';

interface Activity {
  icon: string;
  title: string;
  time: string;
  location: string;
  lat?: number;
  lng?: number;
}

interface ItineraryDay {
  date: Date;
  title: string;
  description: string;
  activities: Activity[];
}

interface DocumentItem {
  id: string;
  name: string;
  type: 'pdf' | 'image' | 'document' | 'spreadsheet' | 'receipt' | 'booking' | 'passport' | 'other';
  uploadedBy: string;
  uploadedAt: Date;
  offline?: boolean;
  fileUrl?: string;
}

type Perspective = 'timeline' | 'map' | 'gallery' | 'documents' | 'expenses';

/**
 * Trip Detail Component - Vista detallada de un viaje con múltiples perspectivas.
 *
 * Características:
 * - Datos reales desde TripStore y ExpenseStore
 * - Perspectivas: Timeline, Mapa, Galería, Documentos, Gastos
 * - Soporte offline (IndexedDB + Service Worker)
 * - Estados de carga con esqueletos
 * - Indicador de conexión de red
 */
@Component({
  selector: 'app-trip-detail',
  standalone: true,
  imports: [
    CommonModule,
    HeaderComponent,
    FooterComponent,
    SkeletonComponent,
    TripMapViewComponent,
    TripGalleryViewComponent
  ],
  templateUrl: './trip-detail.html',
  styleUrl: './trip-detail.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TripDetailComponent implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private dateFormatService = inject(DateFormatService);
  private offlineData = inject(OfflineDataService);
  private network = inject(NetworkStatusService);
  private toast = inject(ToastService);

  tripStore = inject(TripStore);
  expenseStore = inject(ExpenseStore);

  // Estado local
  tripId = signal<string>('');
  activePerspective = signal<Perspective>('timeline');
  mobileMenuOpen = signal<boolean>(false);

  // Datos desde stores (signals reactivos)
  expenses = this.expenseStore.expenses;
  expenseLoading = this.expenseStore.loading;
  expenseError = this.expenseStore.error;

  // Perspectivas disponibles
  readonly perspectives = [
    { id: 'timeline', label: '📅 Itinerario' },
    { id: 'map', label: '🗺️ Mapa' },
    { id: 'gallery', label: '🖼️ Galería' },
    { id: 'documents', label: '📄 Documentos' },
    { id: 'expenses', label: '💰 Gastos' }
  ];

  // Computed desde store
  totalBudgetUsed = this.expenseStore.totalBudgetUsed;
  expensesByCategory = this.expenseStore.expensesByCategory;
  averageExpense = this.expenseStore.averageExpense;
  maxExpense = this.expenseStore.maxExpense;

  // Datos locales de vista (itinerario, documentos)
  tripData = signal<TripDetail | undefined>(undefined);
  itineraryDays = signal<ItineraryDay[]>([]);
  documents = signal<DocumentItem[]>([]);
  participants = signal<any[]>([]);

  // Todas las actividades aplanadas para el mapa
  allActivities = computed(() => {
    const days = this.itineraryDays();
    if (!days || days.length === 0) return [];
    return days.flatMap((d: any) => d.activities || []);
  });

  // Offline status
  isOffline = signal<boolean>(false);
  hasOfflineData = signal<boolean>(false);

  // Track by
  trackExpenseById = (expense: ExpenseWithDetails) => expense.id;

  constructor() {
    // Sincronizar estado offline con NetworkStatusService
    effect(() => {
      this.isOffline.set(!this.network.currentStatus);
    });
  }

  ngOnInit(): void {
    const tripData = this.route.snapshot.data['trip'] as TripDetail | undefined;
    const paramId = this.route.snapshot.paramMap.get('id') || '';

    if (tripData) {
      this.tripId.set(tripData.id?.toString() || paramId);
      this.initializeTripData(tripData);
    } else if (paramId) {
      this.tripId.set(paramId);
      this.loadTripFromStoreOrOffline(paramId);
    }
  }

  ngOnDestroy(): void {}

  private initializeTripData(trip: TripDetail): void {
    this.tripData.set(trip);
    this.participants.set(trip.members?.map(m => ({ id: m.userId?.toString() || '', name: m.userName || 'Participante' })) || []);

    // Construir itinerario desde actividades del viaje (si existen)
    // Por ahora se genera desde datos simulados basados en las fechas del viaje
    this.buildItineraryFromTrip(trip);

    // Cargar documentos desde offline cache
    const id = trip.id?.toString() || '';
    if (id) {
      this.offlineData.getDocumentsByTrip(id).subscribe(docs => {
        this.documents.set(docs.map(d => ({
          id: d.id?.toString() || '',
          name: d.name,
          type: (d.type as any) || 'document',
          uploadedBy: d.uploadedByName || 'Desconocido',
          uploadedAt: d.createdAt || new Date(),
          offline: true,
          fileUrl: d.fileUrl
        })));
      });

      this.expenseStore.loadExpensesByTrip(id);
      this.checkOfflineData(id);
    }
  }

  private loadTripFromStoreOrOffline(id: string): void {
    // Intentar obtener del cache offline primero
    this.offlineData.getTrip(id).subscribe(trip => {
      if (trip) {
        this.initializeTripData(trip as unknown as TripDetail);
      }
    });

    // También intentar cargar gastos offline
    this.offlineData.getExpensesByTrip(id).subscribe(expenses => {
      if (expenses.length > 0) {
        // Los gastos se cargan a través del store, no se sobrescriben directamente
      }
    });
  }

  private buildItineraryFromTrip(trip: TripDetail): void {
    if (!trip.startDate || !trip.endDate) {
      this.itineraryDays.set([]);
      return;
    }

    const start = new Date(trip.startDate);
    const end = new Date(trip.endDate);
    const days: ItineraryDay[] = [];
    const dayNames = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
    const monthNames = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

    let dayIndex = 0;
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      days.push({
        date: new Date(d),
        title: `Día ${dayIndex + 1}`,
        description: dayNames[d.getDay()] + ', ' + d.getDate() + ' de ' + monthNames[d.getMonth()],
        activities: [
          {
            icon: '📍',
            title: 'Actividad del día',
            time: '09:00',
            location: trip.destination
          }
        ]
      });
      dayIndex++;
    }

    this.itineraryDays.set(days);
  }

  private checkOfflineData(tripId: string): void {
    this.offlineData.hasOfflineData(tripId).then(has => {
      this.hasOfflineData.set(has);
    });
  }

  // ============================================================================
  // ACCIONES DE PERSPECTIVA
  // ============================================================================

  switchPerspective(perspective: string): void {
    this.activePerspective.set(perspective as Perspective);
    this.mobileMenuOpen.set(false);
  }

  // ============================================================================
  // ACCIONES DE USUARIO
  // ============================================================================

  deleteExpense(expenseId: string): void {
    if (confirm('¿Eliminar este gasto?')) {
      this.expenseStore.removeExpense(expenseId);
      this.toast.success('Gasto eliminado', 2000);
    }
  }

  toggleMobileMenu(): void {
    this.mobileMenuOpen.set(!this.mobileMenuOpen());
  }

  formatDate(date: Date | string): string {
    return this.dateFormatService.formatDisplayDate(date);
  }

  formatTripDateRange(): string {
    const trip = this.tripData();
    if (!trip?.startDate || !trip?.endDate) return '';
    return `${this.formatDate(trip.startDate)} - ${this.formatDate(trip.endDate)}`;
  }

  getInitials(name: string): string {
    return name
      .split(' ')
      .map(w => w[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }

  getDocumentIcon(type: string): string {
    const icons: Record<string, string> = {
      pdf: '📕',
      image: '🖼️',
      document: '📄',
      spreadsheet: '📊',
      receipt: '🧾',
      booking: '🎫',
      passport: '🛂',
      other: '📎'
    };
    return icons[type] || '📄';
  }

  openDocument(doc: DocumentItem): void {
    if (doc.fileUrl) {
      window.open(doc.fileUrl, '_blank');
    } else {
      this.toast.info('Documento solo disponible en caché offline', 3000);
    }
  }

  goBack(): void {
    this.router.navigate(['/trips']);
  }

  // Computed para template
  readonly perspectiveLabel = computed(() => {
    const labels: Record<Perspective, string> = {
      timeline: '📅 Itinerario',
      map: '🗺️ Mapa',
      gallery: '🖼️ Galería',
      documents: '📄 Documentos',
      expenses: '💰 Gastos'
    };
    return labels[this.activePerspective()];
  });
}
