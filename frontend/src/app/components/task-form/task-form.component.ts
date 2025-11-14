// Formulário standalone para criação de tarefas com Reactive Forms
import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ApiService, Tarefa } from '../../services/api.service';
import { ToastService } from '../../shared/toast/toast.service';

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <form [formGroup]="form" (ngSubmit)="onSubmit()" class="form">
      <input type="text" formControlName="title" placeholder="Título" aria-label="Título" />
      <input type="date" formControlName="date" aria-label="Data" />
      <select formControlName="status" aria-label="Status">
        <option value="todo">A Fazer</option>
        <option value="in_progress">Em Andamento</option>
        <option value="done">Concluída</option>
      </select>
      <input type="text" formControlName="description" placeholder="Descrição (opcional)" aria-label="Descrição" />
      <button type="submit" [disabled]="form.invalid">Criar</button>
    </form>
  `,
  styles: [`
    .form { display: flex; flex-direction: column; gap: 12px; padding: 12px; background: #f2f7fd; border-radius: 10px; font-family: 'Roboto', Arial, sans-serif; font-size: 13px; font-weight: 700; }
    .form input, .form select { height: 40px; padding: 0 10px; border: 1px solid #9cc3e6; border-radius: 8px; width: 100%; max-width: 100%; box-sizing: border-box; display: block; }
    .form button { height: 40px; background: #0b66c3; color: white; border: none; border-radius: 8px; padding: 0 20px; cursor: pointer; align-self: center; display: inline-flex; align-items: center; justify-content: center; }
    .form input, .form select, .form button { font-family: 'Roboto', Arial, sans-serif; font-size: 13px; font-weight: 700; }
    .form input:focus, .form select:focus { outline: none; box-shadow: 0 0 0 3px #d9ecff; }
    .form button:disabled { background: #8fb3f4; cursor: not-allowed; }
    @media (max-width: 768px) { .form { gap: 10px; } }
  `]
})
export class TaskFormComponent {
  // Emite tarefa criada para consumo pelo componente pai
  @Output() created = new EventEmitter<Tarefa>();

  private api: ApiService;
  private toast: ToastService;
  private fb: FormBuilder;

  // Data padrão: hoje em formato YYYY-MM-DD
  private hojeStr(): string {
    const d = new Date();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${d.getFullYear()}-${mm}-${dd}`;
  }

  // Construção do formulário com validações (definida no construtor)
  form!: any;

  constructor(api: ApiService, fb: FormBuilder, toast: ToastService) {
    this.api = api;
    this.fb = fb;
    this.toast = toast;
    // Inicializa o formulário aqui para evitar uso antes da inicialização
    this.form = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(255)]],
      date: [this.hojeStr(), [Validators.required]],
      status: ['todo', [Validators.required]],
      description: [''],
    });
  }

  onSubmit() {
    if (this.form.invalid) return;
    const tarefa: Tarefa = this.form.getRawValue() as unknown as Tarefa;
    this.api.createTask(tarefa).subscribe({
      next: (resp) => {
        if (resp.sucesso) {
          this.created.emit(resp.data);
          this.form.reset({ title: '', date: this.hojeStr(), status: 'todo', description: '' });
          this.toast.success('Tarefa criada');
        }
      },
      error: () => { this.toast.error('Falha ao criar tarefa'); }
    });
  }
}
