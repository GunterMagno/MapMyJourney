import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { ChatComponent } from '../../../../components/shared/chat/chat.component';

@Component({
  selector: 'app-chat-page',
  standalone: true,
  imports: [CommonModule, ChatComponent],
  template: `
    <div class="chat-page">
      <app-chat [tripId]="tripId"></app-chat>
    </div>
  `,
  styles: [`
    .chat-page {
      height: 100vh;
      display: flex;
      flex-direction: column;
      background: var(--bg-body);
      font-family: var(--font-tertiary);
    }
  `]
})
export class ChatPageComponent {
  private route = inject(ActivatedRoute);
  tripId = this.route.snapshot.paramMap.get('id') || '';
}
