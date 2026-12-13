import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { DataPersistenceService } from '../../../../services/data-persistence.service';
import { ToastService } from '../../../../core/services/toast.service';

interface PollOption {
  id: string;
  text: string;
  votes: number;
  votedBy: string[];
}

interface Poll {
  id: string;
  tripId: string;
  question: string;
  options: PollOption[];
  createdBy: string;
  createdAt: string;
  isClosed: boolean;
  multipleSelection: boolean;
}

@Component({
  selector: 'app-polls',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="polls-page">
      <main class="polls-main">
        <section class="polls-section">
          <h1 class="polls-title">🗳️ Votaciones</h1>

          <!-- Crear votación -->
          <div class="polls-create-card">
            <h2 class="polls-card-title">Crear Nueva Votación</h2>
            <form class="polls-create-form" (ngSubmit)="createPoll()">
              <div class="polls-form-group">
                <label class="polls-form-label">Pregunta *</label>
                <input
                  type="text"
                  class="polls-form-input"
                  [(ngModel)]="newPollQuestion"
                  name="question"
                  placeholder="Ej: ¿Qué restaurante elegimos para cenar?"
                  required
                />
              </div>

              <div class="polls-form-group">
                <label class="polls-form-label">Opciones (mínimo 2) *</label>
                <div class="polls-options-list">
                  @for (opt of newPollOptions; track opt.id) {
                    <div class="polls-option-row">
                      <input
                        type="text"
                        class="polls-form-input"
                        [(ngModel)]="opt.text"
                        [name]="'option-' + opt.id"
                        placeholder="Opción {{ opt.id + 1 }}"
                        required
                      />
                      <button
                        type="button"
                        class="polls-btn-remove"
                        (click)="removeOption(opt.id)"
                        *ngIf="newPollOptions.length > 2"
                      >
                        ✕
                      </button>
                    </div>
                  }
                  <button
                    type="button"
                    class="polls-btn-add"
                    (click)="addOption()"
                  >
                    + Agregar opción
                  </button>
                </div>
              </div>

              <div class="polls-form-group">
                <label class="polls-form-label">Tipo de votación</label>
                <div class="polls-form-group">
                  <label class="polls-radio-label">
                    <input type="radio" [(ngModel)]="newPollMultiple" name="multiSelection" [value]="true">
                    Múltiple selección (varias opciones a la vez)
                  </label>
                  <label class="polls-radio-label">
                    <input type="radio" [(ngModel)]="newPollMultiple" name="multiSelection" [value]="false">
                    Selección única (una opción)
                  </label>
                </div>
              </div>

              <button
                type="submit"
                class="polls-btn-create"
                [disabled]="!canCreatePoll()"
              >
                Crear Votación
              </button>
            </form>
          </div>

          <!-- Votaciones existentes -->
          <h2 class="polls-section-title">Votaciones Activas</h2>

          <div class="polls-list" *ngIf="polls.length > 0; else noPolls">
            @for (poll of polls; track poll.id) {
              <div class="polls-poll-card" [class.polls-poll-card--closed]="poll.isClosed">
                <div class="polls-poll-header">
                  <h3 class="polls-poll-question">{{ poll.question }}</h3>
                  <span
                    class="polls-poll-status"
                    [class.polls-poll-status--closed]="poll.isClosed"
                  >
                    {{ poll.isClosed ? 'Cerrada' : 'Activa' }}
                  </span>
                </div>

                <div class="polls-poll-options">
                  @for (opt of poll.options; track opt.id) {
                    <div class="polls-poll-option" (click)="vote(poll.id, opt.id)" [class.polls-poll-option--selected]="userVoted(poll.id, opt.id)">
                      <div class="polls-poll-option-header">
                        <span class="polls-poll-option-text">{{ opt.text }}</span>
                        <span class="polls-poll-option-votes">{{ opt.votes }} voto{{ opt.votes !== 1 ? 's' : '' }}</span>
                      </div>
                      <div class="polls-poll-option-bar">
                        <div class="polls-poll-option-bar-fill" [style.width.%]="getVotePercentage(poll.id, opt.id)"></div>
                      </div>
                    </div>
                  }
                </div>

                <div class="polls-poll-actions">
                  @if (!poll.isClosed && userHasVoted(poll.id)) {
                    <button class="polls-btn-vote" (click)="vote(poll.id, poll.options[0]?.id || '')">
                      Votar
                    </button>
                  } @else if (poll.isClosed) {
                    <span class="polls-poll-closed">Votación cerrada</span>
                  } @else {
                    <span class="polls-poll-voted">Ya votaste</span>
                  }
                </div>
              </div>
            }
          </div>

          <div class="no-polls" *ngIf="polls.length === 0">
            <p>No hay votaciones aún. Crea la primera.</p>
          </div>
        </section>
      </main>
    </div>
  `,
  styles: [`
    .polls-page {
      min-height: 100vh;
      background-color: var(--bg-body);
      font-family: var(--font-tertiary);
    }

    .polls-main {
      max-width: 800px;
      margin: 0 auto;
      padding: var(--spacing-8) var(--spacing-4);
    }

    .polls-section {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-8);
    }

    .polls-title {
      font-size: var(--font-size-tittle-h2);
      color: var(--text-main);
      margin-bottom: var(--spacing-4);
      font-family: var(--font-primary);
    }

    .polls-create-card {
      background: var(--bg-card);
      border: 1px solid var(--border-color);
      border-radius: var(--border-radius-medium);
      padding: var(--spacing-8);
      box-shadow: var(--shadow-md);
      margin-bottom: var(--spacing-8);
    }

    .polls-card-title {
      font-size: var(--font-size-tittle-h4);
      color: var(--text-main);
      margin: 0 0 var(--spacing-6) 0;
    }

    .polls-create-form {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-6);
    }

    .polls-form-group {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-2);
    }

    .polls-form-label {
      font-size: var(--font-size-medium);
      font-weight: var(--font-weight-semibold);
      color: var(--text-main);
    }

    .polls-form-input {
      min-height: 44px;
      padding: var(--spacing-3);
      border: 1px solid var(--border-color);
      border-radius: var(--border-radius-small);
      font-size: var(--font-size-medium);
      font-family: var(--font-tertiary);
      color: var(--text-main);
      background: var(--bg-body);
    }

    .polls-form-input:focus {
      outline: none;
      border-color: var(--principal-color);
      box-shadow: 0 0 0 3px rgba(239, 71, 111, 0.1);
    }

    .polls-options-list {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-3);
    }

    .polls-option-row {
      display: flex;
      gap: var(--spacing-3);
      align-items: center;
    }

    .polls-btn-remove {
      background: var(--error-color);
      color: var(--text-inverse);
      border: none;
      border-radius: var(--border-radius-small);
      width: 32px;
      height: 32px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .polls-btn-add {
      background: var(--bg-surface);
      border: 1px solid var(--border-color);
      border-radius: var(--border-radius-small);
      padding: var(--spacing-3) var(--spacing-6);
      font-size: var(--font-size-medium);
      color: var(--text-main);
      cursor: pointer;
      align-self: flex-start;
      transition: all var(--transition-fast);
    }

    .polls-btn-add:hover {
      background: var(--hover-bg);
    }

    .polls-btn-create {
      min-height: 48px;
      padding: var(--spacing-4) var(--spacing-8);
      border: none;
      border-radius: var(--border-radius-small);
      background: var(--principal-color);
      color: var(--text-inverse);
      font-size: var(--font-size-medium);
      font-weight: var(--font-weight-semibold);
      cursor: pointer;
      transition: all var(--transition-fast);
      align-self: flex-start;
    }

    .polls-btn-create:hover:not(:disabled) {
      background: var(--principal-color-hover);
      transform: translateY(-2px);
    }

    .polls-btn-create:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .polls-section-title {
      font-size: var(--font-size-tittle-h4);
      color: var(--text-main);
      margin-bottom: var(--spacing-4);
    }

    .polls-list {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-4);
    }

    .polls-poll-card {
      background: var(--bg-card);
      border: 1px solid var(--border-color);
      border-radius: var(--border-radius-medium);
      padding: var(--spacing-6);
      box-shadow: var(--shadow-md);
    }

    .polls-poll-card--closed {
      opacity: 0.7;
    }

    .polls-poll-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: var(--spacing-4);
    }

    .polls-poll-question {
      font-size: var(--font-size-medium);
      font-weight: var(--font-weight-semibold);
      color: var(--text-main);
      margin: 0;
    }

    .polls-poll-status {
      font-size: var(--font-size-extra-small);
      font-weight: var(--font-weight-bold);
      padding: var(--spacing-1) var(--spacing-3);
      border-radius: var(--border-radius-full);
    }

    .polls-poll-status--closed {
      background: var(--error-color-disabled);
      color: var(--error-color);
    }

    .polls-poll-status:not(.polls-poll-status--closed) {
      background: var(--correct-color-disabled);
      color: var(--correct-color);
    }

    .polls-poll-options {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-2);
      margin-bottom: var(--spacing-4);
    }

    .polls-poll-option {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-2);
      cursor: pointer;
      transition: all var(--transition-fast);
    }

    .polls-poll-option:hover {
      background: var(--hover-bg);
      border-radius: var(--border-radius-small);
      padding: var(--spacing-2);
    }

    .polls-poll-option--selected {
      background: var(--principal-color-disabled);
      border-radius: var(--border-radius-small);
      padding: var(--spacing-2);
    }

    .polls-poll-option-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .polls-poll-option-text {
      font-size: var(--font-size-medium);
      color: var(--text-main);
    }

    .polls-poll-option-votes {
      font-size: var(--font-size-small);
      color: var(--text-secondary);
      font-weight: var(--font-weight-semibold);
    }

    .polls-poll-option-bar {
      height: 8px;
      background: var(--border-color);
      border-radius: var(--border-radius-full);
      overflow: hidden;
    }

    .polls-poll-option-bar-fill {
      height: 100%;
      background: var(--principal-color);
      border-radius: var(--border-radius-full);
      transition: width 0.3s ease;
    }

    .polls-poll-actions {
      display: flex;
      gap: var(--spacing-3);
    }

    .polls-btn-vote {
      min-height: 44px;
      padding: var(--spacing-3) var(--spacing-6);
      border: none;
      border-radius: var(--border-radius-small);
      background: var(--principal-color);
      color: var(--text-inverse);
      font-weight: var(--font-weight-semibold);
      cursor: pointer;
      transition: all var(--transition-fast);
    }

    .polls-btn-vote:hover {
      background: var(--principal-color-hover);
      transform: translateY(-2px);
    }

    .polls-poll-closed {
      font-size: var(--font-size-small);
      color: var(--text-secondary);
    }

    .polls-poll-voted {
      font-size: var(--font-size-small);
      color: var(--correct-color);
    }

    .no-polls {
      text-align: center;
      padding: var(--spacing-12);
      color: var(--text-secondary);
    }

    @media (max-width: 640px) {
      .polls-main {
        padding: var(--spacing-6) var(--spacing-3);
      }

      .polls-create-card {
        padding: var(--spacing-6);
      }

      .polls-option-row {
        flex-direction: column;
        align-items: stretch;
      }

      .polls-btn-remove {
        align-self: flex-end;
      }

      .polls-poll-actions {
        flex-direction: column;
      }
    }
  `]
})
export class PollsComponent implements OnInit {
  private persistence = inject(DataPersistenceService);
  private toastService = inject(ToastService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  polls: Poll[] = [];
  newPollQuestion: string = '';
  newPollOptions: Array<{ id: number; text: string }> = [
    { id: 0, text: '' },
    { id: 1, text: '' }
  ];
  newPollMultiple = false;

  ngOnInit(): void {
    const tripId = this.route.parent?.snapshot.paramMap.get('id');
    this.loadPolls(tripId || '');
  }

  loadPolls(tripId: string): void {
    const all = this.persistence.getPolls() || [];
    this.polls = all.filter((p: Poll) => p.tripId === tripId);
  }

  addOption(): void {
    this.newPollOptions.push({ id: Date.now(), text: '' });
  }

  removeOption(id: number): void {
    if (this.newPollOptions.length > 2) {
      this.newPollOptions = this.newPollOptions.filter(o => o.id !== id);
    }
  }

  canCreatePoll(): boolean {
    return !!this.newPollQuestion.trim() && this.newPollOptions.every(o => o.text.trim() !== '');
  }

  createPoll(): void {
    if (!this.newPollQuestion.trim()) return;
    if (this.newPollOptions.some(o => !o.text.trim())) return;

    const tripId = this.route.parent?.snapshot.paramMap.get('id') || '';
    const user = this.persistence.getCurrentUser();

    const poll: Poll = {
      id: 'poll-' + Date.now(),
      tripId,
      question: this.newPollQuestion.trim(),
      options: this.newPollOptions.map(o => ({
        id: 'opt-' + o.id,
        text: o.text.trim(),
        votes: 0,
        votedBy: []
      })),
      createdBy: user?.id || 'unknown',
      createdAt: new Date().toISOString(),
      isClosed: false,
      multipleSelection: this.newPollMultiple
    };

    const allPolls = this.persistence.getPolls() || [];
    allPolls.push(poll);
    this.persistence.savePolls(allPolls);

    this.toastService.success('Votación creada correctamente');
    this.newPollQuestion = '';
    this.newPollOptions = [
      { id: 0, text: '' },
      { id: 1, text: '' }
    ];
    this.newPollMultiple = false;
    this.loadPolls(tripId);
  }

  vote(pollId: string, optionId: string): void {
    const poll = this.polls.find(p => p.id === pollId);
    if (!poll || poll.isClosed) return;

    const user = this.persistence.getCurrentUser();
    const userId = user?.id || 'unknown';

    if (this.userHasVoted(pollId)) {
      this.toastService.error('Ya votaste en esta encuesta');
      return;
    }

    const option = poll.options.find(o => o.id === optionId);
    if (option) {
      option.votes++;
      option.votedBy.push(userId);
    }

    const allPolls = this.persistence.getPolls() || [];
    const pollIndex = allPolls.findIndex(p => p.id === pollId);
    if (pollIndex !== -1) {
      allPolls[pollIndex] = poll;
      this.persistence.savePolls(allPolls);
    }

    this.toastService.success('¡Voto registrado!');
  }

  userHasVoted(pollId: string): boolean {
    const poll = this.polls.find(p => p.id === pollId);
    if (!poll) return false;
    const user = this.persistence.getCurrentUser();
    const userId = user?.id || 'unknown';
    return poll.options.some(o => o.votedBy.includes(userId));
  }

  userVoted(pollId: string, optionId: string): boolean {
    const poll = this.polls.find(p => p.id === pollId);
    if (!poll) return false;
    const option = poll.options.find(o => o.id === optionId);
    return option?.votedBy.includes(this.persistence.getCurrentUser()?.id || 'unknown') || false;
  }

  getVotePercentage(pollId: string, optionId: string): number {
    const poll = this.polls.find(p => p.id === pollId);
    if (!poll) return 0;
    const total = poll.options.reduce((sum, o) => sum + o.votes, 0);
    if (total === 0) return 0;
    const option = poll.options.find(o => o.id === optionId);
    return option ? Math.round((option.votes / total) * 100) : 0;
  }
}
