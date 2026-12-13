import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { TripService } from '../../../../services/trip.service';
import { AuthService } from '../../../../services/auth.service';
import { DataPersistenceService } from '../../../../services/data-persistence.service';
import { ToastService } from '../../../../core/services/toast.service';
import { Subject, debounceTime } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'app-trip-settings',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  template: `
    <div class="trip-settings">
      <div class="trip-settings__container">
        <h1 class="trip-settings__title">
          <svg class="trip-settings__icon" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
            <path d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58c.18-.14.23-.41.1-.62l-1.92-1.58c.18-.14.23-.41.1-.62l-1.92-1.58c.18-.14.23-.41.1-.62l-1.92-1.58c-.12-.22-.37-.29-.59-.22l-2.39-.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36-2.54c-.04-.24-.24-.41-.48-.41zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z"/>
          </svg>
          Configuración del Viaje
        </h1>

        <p class="trip-settings__subtitle">Personaliza los detalles de tu viaje</p>

        <div class="trip-settings__messages">
          <div *ngIf="successMessage" class="trip-settings__message trip-settings__message--success">
            {{ successMessage }}
          </div>
          <div *ngIf="errorMessage" class="trip-settings__message trip-settings__message--error">
            {{ errorMessage }}
          </div>
        </div>

        <div *ngIf="isLoading" class="trip-settings__loading">
          <div class="trip-settings__spinner"></div>
          <p>Cargando configuración...</p>
        </div>

        <form *ngIf="!isLoading" class="trip-settings__form">
          <div class="trip-settings__form-group">
            <label class="trip-settings__label" for="tripName">Nombre del Viaje</label>
            <input
              id="tripName"
              type="text"
              class="trip-settings__input"
              [(ngModel)]="tripSettings.name"
              (ngModelChange)="onFieldChange()"
              name="name"
              placeholder="Ej: Viaje a París"
              maxlength="100"
            />
          </div>

          <div class="trip-settings__form-group">
            <label class="trip-settings__label" for="destination">Destino</label>
            <input
              id="destination"
              type="text"
              class="trip-settings__input"
              [(ngModel)]="tripSettings.destination"
              (ngModelChange)="onFieldChange()"
              name="destination"
              placeholder="Ej: París, Francia"
              maxlength="100"
            />
          </div>

          <div class="trip-settings__form-group">
            <label class="trip-settings__label" for="description">Descripción</label>
            <textarea
              id="description"
              class="trip-settings__textarea"
              [(ngModel)]="tripSettings.description"
              (ngModelChange)="onFieldChange()"
              name="description"
              placeholder="Describe tu viaje..."
              rows="4"
              maxlength="500"
            ></textarea>
          </div>

          <div class="trip-settings__dates-grid">
            <div class="trip-settings__form-group">
              <label class="trip-settings__label" for="startDate">Fecha de Inicio</label>
              <input
                id="startDate"
                type="date"
                class="trip-settings__input"
                [(ngModel)]="tripSettings.startDate"
                (ngModelChange)="onFieldChange()"
                name="startDate"
              />
            </div>

            <div class="trip-settings__form-group">
              <label class="trip-settings__label" for="endDate">Fecha de Fin</label>
              <input
                id="endDate"
                type="date"
                class="trip-settings__input"
                [(ngModel)]="tripSettings.endDate"
                (ngModelChange)="onFieldChange()"
                name="endDate"
              />
            </div>
          </div>

          <div class="trip-settings__actions">
            <button
              type="button"
              class="trip-settings__button trip-settings__button--primary"
              (click)="saveSettings()"
              [disabled]="isSaved || isLoading"
            >
              Guardar Cambios
            </button>
            <button
              type="button"
              class="trip-settings__button trip-settings__button--secondary"
              (click)="undoChanges()"
              [disabled]="isSaved"
            >
              Deshacer
            </button>
          </div>
        </form>

        <section class="trip-settings__invites">
          <h2 class="trip-settings__invites-title">
            <svg class="trip-settings__invites-icon" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
            </svg>
            Participantes e Invitaciones
          </h2>

          <div class="trip-settings__participants-list">
            <h3 class="trip-settings__participants-subtitle">Participantes ({{ participants.length }})</h3>
            <div class="trip-settings__participant-item" *ngFor="let p of participants">
              <span class="trip-settings__participant-name">{{ p.name }}</span>
              <span class="trip-settings__participant-role" [class.trip-settings__participant-role--leader]="p.role === 'OWNER'">
                {{ p.role === 'OWNER' ? 'Líder' : 'Participante' }}
              </span>
            </div>
            <div class="trip-settings__participant-empty" *ngIf="participants.length === 0">
              <p>No hay participantes aún.</p>
            </div>
          </div>

          @if (isLeader) {
            <div class="trip-settings__invite-form">
              <h3 class="trip-settings__invite-title">Invitar a alguien</h2>
              <form [formGroup]="inviteForm" (ngSubmit)="inviteParticipant()" class="trip-settings__invite-form-inner">
                <input
                  type="email"
                  class="trip-settings__invite-input"
                  formControlName="email"
                  placeholder="email@ejemplo.com"
                />
                <button
                  type="submit"
                  class="trip-settings__invite-btn trip-settings__invite-btn--primary"
                  [disabled]="!inviteForm.valid || inviteLoading"
                >
                  {{ inviteLoading ? 'Enviando...' : 'Invitar' }}
                </button>
              </form>
            </div>
          }

          <div class="trip-settings__not-leader" *ngIf="!isLeader">
            <p>Solo el líder del viaje puede invitar a nuevos participantes.</p>
          </div>
        </section>
      </div>
    </div>
  `,
  styles: [`
    .trip-settings {
      min-height: 100vh;
      background-color: var(--bg-body);
      font-family: var(--font-tertiary);
      padding: var(--spacing-6);
    }

    .trip-settings__container {
      max-width: 800px;
      margin: 0 auto;
      border-radius: 12px;
      padding: var(--spacing-8);
      box-shadow: 0 4px 20px rgba(17, 138, 178, 0.1);
    }

    .trip-settings__title {
      display: flex;
      align-items: flex-start;
      gap: var(--spacing-3);
      font-size: 2rem;
      font-weight: 700;
      color: var(--quinary-color);
      margin: 0 0 var(--spacing-2) 0;
      word-break: break-word;
    }

    .trip-settings__icon {
      width: 32px;
      height: 32px;
      min-width: 32px;
      color: var(--quaternary-color);
      flex-shrink: 0;
    }

    .trip-settings__subtitle {
      color: var(--text-secondary);
      font-size: 1rem;
      margin: 0 0 var(--spacing-6) 0;
    }

    .trip-settings__message {
      padding: var(--spacing-3) var(--spacing-4);
      border-radius: 8px;
      margin-bottom: var(--spacing-4);
      display: flex;
      align-items: center;
      gap: var(--spacing-2);
      font-weight: 500;
    }

    .trip-settings__message--success {
      background: var(--correct-color-disabled);
      color: var(--correct-color);
    }

    .trip-settings__message--error {
      background-color: var(--error-color-disabled);
      color: var(--error-color);
    }

    .trip-settings__loading {
      text-align: center;
      padding: var(--spacing-8);
      color: var(--text-secondary);
    }

    .trip-settings__spinner {
      width: 40px;
      height: 40px;
      border: 4px solid var(--border-color);
      border-top-color: var(--quaternary-color);
      border-radius: 50%;
      animation: spin 1s linear infinite;
      margin: 0 auto var(--spacing-4) auto;
    }

    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }

    .trip-settings__form {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-6);
    }

    .trip-settings__form-group {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-2);
    }

    .trip-settings__label {
      display: block;
      color: var(--text-main);
      font-weight: var(--font-weight-medium);
      font-size: var(--font-size-medium);
      margin-bottom: var(--spacing-2);
    }

    .trip-settings__input {
      width: 100%;
      min-height: 44px;
      padding: var(--spacing-3);
      border: 1px solid var(--border-color);
      border-radius: var(--border-radius-small);
      font-size: var(--font-size-medium);
      font-family: var(--font-tertiary);
      color: var(--text-main);
      background: var(--bg-body);
    }

    .trip-settings__input:focus {
      outline: none;
      border-color: var(--principal-color);
      box-shadow: 0 0 0 3px rgba(239, 71, 111, 0.1);
    }

    .trip-settings__textarea {
      min-height: 120px;
      resize: vertical;
    }

    .trip-settings__dates-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: var(--spacing-4);
    }

    .trip-settings__actions {
      display: flex;
      gap: var(--spacing-4);
      margin-top: var(--spacing-8);
    }

    .trip-settings__button {
      min-height: 48px;
      padding: var(--spacing-4) var(--spacing-8);
      border: none;
      border-radius: var(--border-radius-small);
      font-size: var(--font-size-medium);
      font-weight: var(--font-weight-semibold);
      cursor: pointer;
      transition: all var(--transition-fast);
      font-family: var(--font-tertiary);
      flex: 1;
    }

    .trip-settings__button--primary {
      background: var(--principal-color);
      color: var(--text-inverse);
    }

    .trip-settings__button--primary:hover:not(:disabled) {
      background: var(--principal-color-hover);
      transform: translateY(-2px);
    }

    .trip-settings__button--primary:disabled {
      background-color: var(--quinary-color-disabled);
      cursor: not-allowed;
      opacity: 0.6;
    }

    .trip-settings__button--secondary {
      background: var(--bg-surface);
      color: var(--text-main);
      border: 1px solid var(--border-color);
    }

    .trip-settings__button--secondary:hover:not(:disabled) {
      background: var(--hover-bg);
      transform: translateY(-2px);
    }

    .trip-settings__button--secondary:disabled {
      color: var(--quinary-color-disabled);
      border-color: var(--quinary-color-disabled);
      cursor: not-allowed;
      opacity: 0.6;
    }

    .trip-settings__invites {
      margin-top: var(--spacing-8);
      padding-top: var(--spacing-8);
      border-top: 1px solid var(--border-color);
    }

    .trip-settings__invites-title {
      display: flex;
      align-items: center;
      gap: var(--spacing-3);
      font-size: var(--font-size-tittle-h4);
      color: var(--text-main);
      margin: 0 0 var(--spacing-6) 0;
    }

    .trip-settings__invites-icon {
      width: 24px;
      height: 24px;
      color: var(--quaternary-color);
    }

    .trip-settings__participants-list {
      margin-bottom: var(--spacing-6);
    }

    .trip-settings__participants-subtitle {
      font-size: var(--font-size-medium);
      font-weight: var(--font-weight-semibold);
      color: var(--text-main);
      margin: 0 0 var(--spacing-4) 0;
    }

    .trip-settings__participant-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: var(--spacing-3) var(--spacing-4);
      background: var(--bg-body);
      border: 1px solid var(--border-color);
      border-radius: var(--border-radius-small);
      margin-bottom: var(--spacing-2);
    }

    .trip-settings__participant-name {
      font-weight: var(--font-weight-medium);
      color: var(--text-main);
    }

    .trip-settings__participant-role {
      font-size: var(--font-size-extra-small);
      font-weight: var(--font-weight-semibold);
      text-transform: uppercase;
      letter-spacing: 0.5px;
      padding: var(--spacing-1) var(--spacing-3);
      border-radius: var(--border-radius-full);
    }

    .trip-settings__participant-role--leader {
      background-color: var(--principal-color-disabled);
      color: var(--principal-color);
    }

    .trip-settings__participant-empty {
      text-align: center;
      padding: var(--spacing-6);
      color: var(--text-secondary);
    }

    .trip-settings__invite-form {
      margin-top: var(--spacing-6);
    }

    .trip-settings__invite-title {
      font-size: var(--font-size-medium);
      font-weight: var(--font-weight-semibold);
      color: var(--text-main);
      margin: 0 0 var(--spacing-4) 0;
    }

    .trip-settings__invite-form-inner {
      display: flex;
      gap: var(--spacing-3);
    }

    .trip-settings__invite-input {
      flex: 1;
      min-height: 44px;
      padding: var(--spacing-3);
      border: 1px solid var(--border-color);
      border-radius: var(--border-radius-small);
      font-size: var(--font-size-medium);
      font-family: var(--font-tertiary);
      color: var(--text-main);
      background: var(--bg-body);
    }

    .trip-settings__invite-btn {
      min-height: 44px;
      padding: 0 var(--spacing-6);
      border: none;
      border-radius: var(--border-radius-small);
      font-size: var(--font-size-medium);
      font-weight: var(--font-weight-semibold);
      cursor: pointer;
      transition: all var(--transition-fast);
      white-space: nowrap;
    }

    .trip-settings__invite-btn--primary {
      background: var(--principal-color);
      color: var(--text-inverse);
    }

    .trip-settings__invite-btn--primary:hover:not(:disabled) {
      background: var(--principal-color-hover);
      transform: translateY(-2px);
    }

    .trip-settings__invite-btn--primary:disabled {
      background-color: var(--quinary-color-disabled);
      cursor: not-allowed;
      opacity: 0.6;
    }

    .trip-settings__not-leader {
      padding: var(--spacing-6);
      background: var(--bg-surface);
      border-radius: var(--border-radius-small);
      color: var(--text-secondary);
      font-size: var(--font-size-small);
    }
  `]
})
export class TripSettingsComponent implements OnInit, OnDestroy {
  tripSettings: any = {
    id: 0,
    name: '',
    destination: '',
    description: '',
    startDate: '',
    endDate: ''
  };

  originalSettings: TripSettings = { ...this.tripSettings };
  isLoading = false;
  isSaved = true;
  errorMessage = '';
  successMessage = '';
  isAutoSaving = false;

  private destroy$ = new Subject<void>();
  private autoSaveSubject$ = new Subject<void>();
  private tripId: number = 0;

  inviteForm: FormGroup;
  participants: any[] = [];
  isLeader = false;
  inviteLoading = false;
  inviteEmail = '';

  constructor(
    private fb: FormBuilder,
    private tripService: TripService,
    private toastService: ToastService,
    private autoSaveStateService: AutoSaveStateService,
    private route: ActivatedRoute
  ) {
    this.inviteForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]]
    });
  }

  ngOnInit(): void {
    this.route.parent?.params.pipe(takeUntil(this.destroy$)).subscribe(params => {
      this.tripId = parseInt(params['id'], 10);
      this.loadTripSettings();
      this.loadParticipants();
      this.checkLeader();
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.autoSaveStateService.registerSaveCallback(null as any);
  }

  loadTripSettings(): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.tripService.getTripById(this.tripId).pipe(takeUntil(this.destroy$)).subscribe({
      next: (trip: any) => {
        this.tripSettings = {
          id: trip.id,
          name: trip.name || '',
          destination: trip.destination || '',
          description: trip.description || '',
          startDate: this.formatDateForInput(trip.startDate),
          endDate: this.formatDateForInput(trip.endDate)
        };
        this.originalSettings = JSON.parse(JSON.stringify(this.tripSettings));
        this.isLoading = false;
        this.clearMessages();
      },
      error: (error) => {
        this.errorMessage = 'Error al cargar la configuración del viaje';
        this.isLoading = false;
        console.error('Error loading trip:', error);
      }
    });
  }

  saveSettings(): void {
    if (!this.validateForm()) {
      this.errorMessage = 'Por favor completa todos los campos correctamente';
      return;
    }

    this.isLoading = true;
    const updateData = {
      name: this.tripSettings.name,
      destination: this.tripSettings.destination,
      description: this.tripSettings.description,
      startDate: this.formatDateForServer(this.tripSettings.startDate),
      endDate: this.formatDateForServer(this.tripSettings.endDate)
    };

    this.tripService.updateTrip(this.tripId, updateData).pipe(takeUntil(this.destroy$)).subscribe({
      next: () => {
        this.originalSettings = JSON.parse(JSON.stringify(this.tripSettings));
        this.isSaved = true;
        this.successMessage = 'Configuración guardada correctamente';
        this.isLoading = false;
        this.clearSuccessMessage();
      },
      error: (error) => {
        this.errorMessage = 'Error al guardar la configuración';
        this.isLoading = false;
        console.error('Error updating trip:', error);
      }
    });
  }

  undoChanges(): void {
    this.tripSettings = JSON.parse(JSON.stringify(this.originalSettings));
    this.isSaved = true;
    this.errorMessage = '';
  }

  onFieldChange(): void {
    const isCurrentlySaved = JSON.stringify(this.tripSettings) === JSON.stringify(this.originalSettings);

    if (this.isSaved && !isCurrentlySaved) {
      this.isSaved = false;
      this.autoSaveStateService.setIsSaved(false);
      console.log('✏️ Cambios detectados, iniciando auto-save en 2.5 minutos');
      this.autoSaveSubject$.next();
    } else if (!this.isSaved && isCurrentlySaved) {
      this.isSaved = true;
      this.autoSaveStateService.setIsSaved(true);
      console.log('✅ Cambios revertidos');
    }
  }

  private autoSave(): void {
    this.performAutoSave(() => {}, () => {});
  }

  private performAutoSave(resolve: () => void, reject: () => void): void {
    if (this.isSaved) {
      console.log('⏭️ Sin cambios, ignorando auto-save');
      resolve();
      return;
    }

    if (!this.validateForm()) {
      console.log('⚠️ Formulario inválido, no se puede guardar');
      reject();
      return;
    }

    this.isAutoSaving = true;
    this.autoSaveStateService.setIsAutoSaving(true);
    console.log('💾 Guardando cambios automáticamente...');

    const updateData = {
      name: this.tripSettings.name,
      destination: this.tripSettings.destination,
      description: this.tripSettings.description,
      startDate: this.formatDateForServer(this.tripSettings.startDate),
      endDate: this.formatDateForServer(this.tripSettings.endDate)
    };

    this.tripService.updateTrip(this.tripId, updateData).pipe(takeUntil(this.destroy$)).subscribe({
      next: () => {
        this.originalSettings = JSON.parse(JSON.stringify(this.tripSettings));
        this.isSaved = true;
        this.isAutoSaving = false;
        this.autoSaveStateService.setIsAutoSaving(false);
        this.autoSaveStateService.setIsSaved(true);
        this.toastService.success('Configuración guardada correctamente');
        console.log('✅ Auto-save completado');
        resolve();
      },
      error: (error) => {
        this.isAutoSaving = false;
        this.autoSaveStateService.setIsAutoSaving(false);
        this.toastService.error('Error al guardar la configuración');
        console.error('❌ Error en auto-save:', error);
        reject();
      }
    });
  }

  private validateForm(): boolean {
    return !!(
      this.tripSettings.name.trim() &&
      this.tripSettings.destination.trim() &&
      this.tripSettings.description.trim() &&
      this.tripSettings.startDate &&
      this.tripSettings.endDate &&
      new Date(this.tripSettings.startDate) < new Date(this.tripSettings.endDate)
    );
  }

  private formatDateForInput(dateString: string): string {
    if (!dateString) return '';
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  private formatDateForServer(dateString: string): string {
    if (!dateString) return '';
    return new Date(dateString).toISOString().split('T')[0];
  }

  private clearMessages(): void {
    setTimeout(() => {
      this.errorMessage = '';
      this.successMessage = '';
    }, 3000);
  }

  loadParticipants(): void {
    this.tripService.getTripParticipants(this.tripId).pipe(takeUntil(this.destroy$)).subscribe({
      next: (participants: any[]) => {
        this.participants = participants;
      },
      error: () => {
        this.participants = [];
      }
    });
  }

  checkLeader(): void {
    this.tripService.isTripLeader(this.tripId).pipe(takeUntil(this.destroy$)).subscribe({
      next: (isLeader: boolean) => {
        this.isLeader = isLeader;
      },
      error: () => {
        this.isLeader = false;
      }
    });
  }

  inviteParticipant(): void {
    if (!this.inviteForm.valid || !this.isLeader) return;

    const email = this.inviteForm.value.email;
    this.inviteLoading = true;

    this.tripService.inviteParticipant(this.tripId, email).pipe(takeUntil(this.destroy$)).subscribe({
      next: () => {
        this.toastService.success('Participante invitado correctamente');
        this.inviteForm.reset();
        this.inviteLoading = false;
        this.loadParticipants();
      },
      error: (err: any) => {
        this.inviteLoading = false;
        this.toastService.error(err.message || 'Error al invitar participante');
      }
    });
  }
}
