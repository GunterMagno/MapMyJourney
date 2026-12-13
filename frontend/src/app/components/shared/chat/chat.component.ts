import { Component, OnInit, inject, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataPersistenceService } from '../../../services/data-persistence.service';

export interface ChatMessage {
  id: string;
  tripId: string;
  userId: string;
  userName: string;
  message: string;
  createdAt: string;
}

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="chat-container">
      <div class="chat-header">
        <h3 class="chat-header__title">💬 Chat del Viaje</h3>
        <span class="chat-header__status">● En línea</span>
      </div>

      <div class="chat-messages" #messagesContainer>
        <div *ngFor="let msg of messages" class="chat-message" [class.chat-message--own]="msg.userId === currentUserId">
          <div class="chat-message__header">
            <span class="chat-message__user">{{ msg.userName }}</span>
            <span class="chat-message__time">{{ msg.createdAt | date:'HH:mm' }}</span>
          </div>
          <div class="chat-message__text">{{ msg.message }}</div>
        </div>
        <div *ngIf="messages.length === 0" class="chat-empty">
          <p>No hay mensajes aún. ¡Inicia la conversación!</p>
        </div>
      </div>

      <div class="chat-input-area">
        <form class="chat-form" (ngSubmit)="sendMessage()">
          <input
            type="text"
            class="chat-form__input"
            placeholder="Escribe un mensaje..."
            [(ngModel)]="newMessage"
            name="newMessage"
            [disabled]="!newMessage.trim()"
          />
          <button
            type="submit"
            class="chat-form__btn"
            [disabled]="!newMessage.trim()"
          >
            Enviar
          </button>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .chat-container {
      display: flex;
      flex-direction: column;
      height: 100%;
      background: var(--bg-body);
      font-family: var(--font-tertiary);
    }

    .chat-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: var(--spacing-4) var(--spacing-6);
      background: var(--bg-card);
      border-bottom: 1px solid var(--border-color);
      box-shadow: var(--shadow-sm);
    }

    .chat-header__title {
      margin: 0;
      font-size: var(--font-size-medium);
      font-weight: var(--font-weight-semibold);
      color: var(--text-main);
      display: flex;
      align-items: center;
      gap: var(--spacing-2);
    }

    .chat-header__status {
      font-size: var(--font-size-extra-small);
      color: var(--correct-color);
      font-weight: var(--font-weight-semibold);
    }

    .chat-messages {
      flex: 1;
      overflow-y: auto;
      padding: var(--spacing-6);
      display: flex;
      flex-direction: column;
      gap: var(--spacing-4);
    }

    .chat-empty {
      display: flex;
      align-items: center;
      justify-content: center;
      height: 100%;
      color: var(--text-secondary);
      font-size: var(--font-size-medium);
    }

    .chat-message {
      max-width: 75%;
      animation: chat-message-fade 0.3s ease-out;
    }

    .chat-message--own {
      align-self: flex-end;
    }

    .chat-message__header {
      display: flex;
      justify-content: space-between;
      font-size: var(--font-size-extra-small);
      margin-bottom: var(--spacing-1);
    }

    .chat-message__user {
      font-weight: var(--font-weight-semibold);
      color: var(--text-main);
    }

    .chat-message--own .chat-message__user {
      color: var(--text-secondary);
    }

    .chat-message__time {
      color: var(--text-secondary);
    }

    .chat-message__text {
      padding: var(--spacing-3) var(--spacing-4);
      border-radius: var(--border-radius-medium);
      font-size: var(--font-size-medium);
      line-height: var(--line-height-normal);
      word-wrap: break-word;
    }

    .chat-message--own .chat-message__text {
      background: var(--principal-color);
      color: var(--text-inverse);
      border-bottom-right-radius: 4px;
    }

    .chat-message:not(.chat-message--own) .chat-message__text {
      background: var(--bg-surface);
      color: var(--text-main);
      border: 1px solid var(--border-color);
      border-bottom-left-radius: 4px;
    }

    .chat-input-area {
      padding: var(--spacing-4);
      background: var(--bg-card);
      border-top: 1px solid var(--border-color);
    }

    .chat-form {
      display: flex;
      gap: var(--spacing-3);
      max-width: 600px;
      margin: 0 auto;
    }

    .chat-form__input {
      flex: 1;
      min-height: 44px;
      padding: var(--spacing-3);
      border: 1px solid var(--border-color);
      border-radius: var(--border-radius-full);
      font-size: var(--font-size-medium);
      font-family: var(--font-tertiary);
      color: var(--text-main);
      background: var(--bg-body);
    }

    .chat-form__input:focus {
      outline: none;
      border-color: var(--principal-color);
      box-shadow: 0 0 0 3px rgba(239, 71, 111, 0.1);
    }

    .chat-form__btn {
      min-height: 44px;
      padding: 0 var(--spacing-6);
      border: none;
      border-radius: var(--border-radius-full);
      background: var(--principal-color);
      color: var(--text-inverse);
      font-size: var(--font-size-medium);
      font-weight: var(--font-weight-semibold);
      cursor: pointer;
      transition: all var(--transition-fast);
    }

    .chat-form__btn:hover:not(:disabled) {
      background: var(--principal-color-hover);
      transform: translateY(-2px);
    }

    .chat-form__btn:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    @keyframes chat-message-fade {
      from {
        opacity: 0;
        transform: translateY(10px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    @media (max-width: 640px) {
      .chat-header {
        padding: var(--spacing-4);
      }

      .chat-messages {
        padding: var(--spacing-4);
      }

      .chat-message {
        max-width: 85%;
      }

      .chat-input-area {
        padding: var(--spacing-3);
      }

      .chat-form {
        gap: var(--spacing-2);
      }

      .chat-form__input {
        min-height: 40px;
      }

      .chat-form__btn {
        min-height: 40px;
        padding: 0 var(--spacing-4);
      }
    }
  `]
})
export class ChatComponent implements OnInit {
  private persistence = inject(DataPersistenceService);

  tripId = input.required<string>();

  messages: ChatMessage[] = [];
  newMessage: string = '';
  currentUserId: string = 'user-1';

  ngOnInit(): void {
    const user = this.persistence.getCurrentUser();
    if (user) {
      this.currentUserId = user.id;
    }
    this.loadMessages();
  }

  loadMessages(): void {
    this.messages = this.persistence.getChatMessages(this.tripId());
  }

  sendMessage(): void {
    if (!this.newMessage.trim()) return;

    const user = this.persistence.getCurrentUser();
    const userName = user?.name || 'Usuario';

    const msg: ChatMessage = {
      id: 'msg-' + Date.now(),
      tripId: this.tripId(),
      userId: this.currentUserId,
      userName: userName,
      message: this.newMessage.trim(),
      createdAt: new Date().toISOString()
    };

    this.persistence.addChatMessage(this.tripId(), msg);
    this.newMessage = '';
    this.loadMessages();
  }
}
