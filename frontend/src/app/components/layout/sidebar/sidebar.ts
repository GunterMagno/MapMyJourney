import { Component, Input, OnInit, OnDestroy, inject } from '@angular/core';
import { RouterModule, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AutoSaveStateService } from '../../../core/services/auto-save-state.service';
import { DateFormatService } from '../../../core/services/date-format.service';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

/**
 * Interfaz para un enlace de navegación del sidebar
 */
export interface SidebarNavLink {
  label: string;           // Texto del enlace (ej: "Dashboard")
  route: string;           // Ruta relativa (ej: "dashboard")
  icon: string;            // Path del icono SVG
  badge?: number;          // Opcional: número de notificaciones
}

/**
 * Interfaz para la información del viaje mostrada en el sidebar
 */
export interface TripSidebarInfo {
  id: number;
  title: string;           // Título del viaje
  destination: string;     // Destino del viaje
  startDate: string;       // Fecha de inicio (ISO)
  endDate: string;         // Fecha de fin (ISO)
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterModule, CommonModule],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss',
})
export class SidebarComponent implements OnInit, OnDestroy {
  // Información del viaje
  @Input() tripInfo?: TripSidebarInfo;
  
  // Enlaces de navegación
  @Input() navLinks: SidebarNavLink[] = [];
  
  // Estado de colapso (para móvil)
  isCollapsed = false;
  isSaved = true;
  isAutoSaving = false;

  private destroy$ = new Subject<void>();
  private dateFormatService = inject(DateFormatService);

  constructor(
    private router: Router,
    private autoSaveStateService: AutoSaveStateService
  ) {}

  ngOnInit(): void {
    // Inicializar navegación si no se proporciona desde el padre
    if (this.navLinks.length === 0) {
      this.initializeDefaultNavLinks();
    }

    // Subscribe to auto-save state changes
    this.autoSaveStateService.getIsSaved()
      .pipe(takeUntil(this.destroy$))
      .subscribe(isSaved => {
        this.isSaved = isSaved;
      });

    this.autoSaveStateService.getIsAutoSaving()
      .pipe(takeUntil(this.destroy$))
      .subscribe(isAutoSaving => {
        this.isAutoSaving = isAutoSaving;
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Inicializa los enlaces de navegación por defecto
   */
  private initializeDefaultNavLinks(): void {
    this.navLinks = [
      { 
        label: 'Dashboard', 
        route: 'dashboard', 
        icon: '/assets/icons/sidebar/dashboard.svg' 
      },
      { 
        label: 'Itinerario', 
        route: 'itinerario', 
        icon: '/assets/icons/sidebar/itinerary.svg' 
      },
      { 
        label: 'Gastos', 
        route: 'gastos', 
        icon: '/assets/icons/sidebar/expenses.svg' 
      },
      { 
        label: 'Documentos', 
        route: 'documentos', 
        icon: '/assets/icons/sidebar/documents.svg',
        badge: 0
      },
      { 
        label: 'Votaciones', 
        route: 'votaciones', 
        icon: '/assets/icons/sidebar/votes.svg' 
      },
      { 
        label: 'Compartir', 
        route: 'compartir', 
        icon: '/assets/icons/sidebar/share.svg' 
      },
      { 
        label: 'Configuración', 
        route: 'configuracion', 
        icon: '/assets/icons/sidebar/settings.svg' 
      }
    ];
  }

  toggleSidebar(): void {
    this.isCollapsed = !this.isCollapsed;
  }

  /**  
   * Abre el chat del viaje  
   */  
  openChat(): void {  
    if (this.tripInfo?.id) {  
      this.router.navigate(['/trips', this.tripInfo.id, 'chat']);  
    }  
  }

  /**
   * Ejecuta el guardado manual
   */
  async saveChanges(): Promise<void> {
    try {
      await this.autoSaveStateService.executeSave();
    } catch (error) {
      console.error('Error saving changes:', error);
    }
  }

  /**
   * Formatea las fechas para mostrar en formato DD-MM-YYYY
   * @example "18-02-2026 - 04-06-2026"
   */
  getFormattedDates(): string {
    if (!this.tripInfo) return '';
    
    const start = new Date(this.tripInfo.startDate);
    const end = new Date(this.tripInfo.endDate);
    
    const formatDate = (date: Date): string => {
      const day = String(date.getDate()).padStart(2, '0');
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const year = date.getFullYear();
      return `${day}-${month}-${year}`;
    };
    
    return `${formatDate(start)} - ${formatDate(end)}`;
  }

  /**
   * Obtiene el destino formateado
   */
  getDestination(): string {
    return this.tripInfo?.destination || '';
  }
}
