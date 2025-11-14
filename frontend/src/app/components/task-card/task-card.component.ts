// Componente standalone de card de tarefa com ícones e cor por status
import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Tarefa } from '../../services/api.service';

// Mapeamento de status para cor e ícone (Font Awesome)
const statusStyles: Record<Tarefa['status'], { color: string; icon: string; label: string }> = {
  todo: { color: '#8fb3f4', icon: 'fa-clipboard-list', label: 'A Fazer' },
  in_progress: { color: '#7fc8f8', icon: 'fa-spinner', label: 'Em Andamento' },
  done: { color: '#79d8b8', icon: 'fa-check-circle', label: 'Concluída' },
};

@Component({
  selector: 'app-task-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="card" [ngClass]="statusClass">
      <div class="card-header">
        <i class="fa" [ngClass]="style.icon" aria-hidden="true"></i>
        <span class="badge" [ngClass]="badgeClass">{{ style.label }}</span>
      </div>
      <div class="card-title">{{ tarefa?.title }}</div>
      <div class="card-desc" *ngIf="tarefa?.description">{{ tarefa?.description }}</div>
      <div class="card-footer">
        <button class="btn" title="A Fazer" (click)="onChangeStatus('todo')"><i class="fa fa-clipboard-list"></i></button>
        <button class="btn" title="Em Andamento" (click)="onChangeStatus('in_progress')"><i class="fa fa-spinner"></i></button>
        <button class="btn" title="Concluída" (click)="onChangeStatus('done')"><i class="fa fa-check-circle"></i></button>
        <button class="btn danger" title="Remover" (click)="onDelete()"><i class="fa fa-trash"></i></button>
      </div>
    </div>
  `,
  styles: [`
    .card { border: 2px solid; border-radius: 10px; padding: 8px 10px; margin: 4px 0; transition: box-shadow 0.2s ease; width: 100%; box-sizing: border-box; display: flex; flex-direction: column; }
    .card.status-todo { border-color: #8fb3f4; background: repeating-linear-gradient(45deg, #8fb3f422 0 10px, #8fb3f410 10px 20px); }
    .card.status-in_progress { border-color: #7fc8f8; background: linear-gradient(135deg, #7fc8f820 0%, #7fc8f810 100%); }
    .card.status-done { border-color: #79d8b8; background: repeating-linear-gradient(135deg, #79d8b822 0 8px, #79d8b810 8px 16px); }
    .card:hover { box-shadow: 0 4px 14px rgba(0,0,0,0.12); }
    .card-header { display: flex; align-items: center; gap: 8px; font-size: 0.9rem; color: #0f2743; }
    .card-title { font-weight: 600; color: #093861; }
    .card-desc { font-size: 0.9rem; color: #355b84; }
    .badge { font-size: 0.75rem; padding: 2px 6px; border-radius: 999px; border: 1px solid; }
    .badge.todo { background: #8fb3f422; border-color: #8fb3f4; color: #0f2743; }
    .badge.in_progress { background: #7fc8f820; border-color: #7fc8f8; color: #0f2743; }
    .badge.done { background: #79d8b822; border-color: #79d8b8; color: #0f2743; }
    .card-footer { display: flex; gap: 6px; justify-content: flex-end; margin-top: 8px; }
    .btn { background: transparent; border: none; cursor: pointer; color: #093861; padding: 4px; border-radius: 6px; }
    .btn:hover { background: #eaf3fb; }
    .btn.danger { color: #b00020; }
  `]
})
export class TaskCardComponent {
  // Tarefa recebida pelo componente
  @Input() tarefa!: Tarefa;

  // Eventos para ações de status e deleção
  @Output() changeStatus = new EventEmitter<Tarefa['status']>();
  @Output() delete = new EventEmitter<void>();

  get style() {
    return statusStyles[this.tarefa?.status ?? 'todo'];
  }

  get statusClass() {
    const s = this.tarefa?.status ?? 'todo';
    return 'status-' + s;
  }

  get badgeClass() {
    const s = this.tarefa?.status ?? 'todo';
    return s;
  }

  // Emitir mudança de status
  onChangeStatus(s: Tarefa['status']) {
    this.changeStatus.emit(s);
  }

  // Emitir deleção
  onDelete() {
    this.delete.emit();
  }
}
