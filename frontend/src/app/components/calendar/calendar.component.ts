// Componente standalone de calendário mensal com suporte a drag-and-drop de tarefas
import { CdkDragDrop, DragDropModule, transferArrayItem } from '@angular/cdk/drag-drop';
import { CommonModule } from '@angular/common';
import { Component, computed, effect, inject, signal, OnInit } from '@angular/core';
import { ApiService, Tarefa } from '../../services/api.service';
import { ToastService } from '../../shared/toast/toast.service';
import { TaskCardComponent } from '../task-card/task-card.component';
import { TaskFormComponent } from '../task-form/task-form.component';

// Utilitário: obter lista de dias do mês com preenchimento por semana (dom-sáb)
function gerarDiasDoCalendario(ano: number, mes: number): { date: string; day: number; isCurrentMonth: boolean }[] {
  // Primeiro dia do mês
  const inicio = new Date(ano, mes - 1, 1);
  const ultimoDia = new Date(ano, mes, 0).getDate();
  const primeiroDiaSemana = inicio.getDay(); // 0=Dom, 6=Sáb
  const dias: { date: string; day: number; isCurrentMonth: boolean }[] = [];

  // Preencher dias vazios antes do início
  for (let i = 0; i < primeiroDiaSemana; i++) {
    dias.push({ date: '', day: 0, isCurrentMonth: false });
  }
  // Dias do mês atual
  for (let d = 1; d <= ultimoDia; d++) {
    const dateStr = `${ano}-${String(mes).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    dias.push({ date: dateStr, day: d, isCurrentMonth: true });
  }
  // Completar a grade até múltiplo de 7
  while (dias.length % 7 !== 0) {
    dias.push({ date: '', day: 0, isCurrentMonth: false });
  }

  return dias;
}

@Component({
  selector: 'app-calendar',
  standalone: true,
  imports: [CommonModule, DragDropModule, TaskCardComponent, TaskFormComponent],
  template: `
    <div class="cal-header">
      <button (click)="prevMonth()" aria-label="Mês anterior">◀</button>
      <div class="title">{{ monthName() }} / {{ year() }}
        <span class="badge">{{ allTasks().length }} tarefas</span>
      </div>
      <button (click)="nextMonth()" aria-label="Próximo mês">▶</button>
      <button class="new-btn" (click)="openForm()" aria-label="Nova tarefa">Nova tarefa</button>
    </div>
    <div class="status" *ngIf="loading() || errorMsg()">
      <span *ngIf="loading()">Carregando...</span>
      <span class="error" *ngIf="errorMsg()">{{ errorMsg() }}</span>
    </div>

    <!-- Grade do calendário em 7 colunas (Dom a Sáb) -->
    <div class="cal-grid" cdkDropListGroup>
      <div class="weekday" *ngFor="let w of weekDays">{{ w }}</div>
      <ng-container *ngFor="let dia of days()">
        <div class="day-cell" [class.out]="!dia.isCurrentMonth">
          <div class="date-label">{{ dia.day || '' }}</div>
          <!-- Área drop para tarefas do dia -->
          <div class="dropzone"
               cdkDropList
               [id]="'drop-' + dia.date"
               [cdkDropListData]="tasksByDate()[dia.date] || []"
               [cdkDropListConnectedTo]="dropIds()"
               [cdkDropListDisabled]="!dia.isCurrentMonth || !dia.date"
               (cdkDropListDropped)="onDrop($event, dia.date)">
            <div class="task" *ngFor="let t of (tasksByDate()[dia.date] || [])" cdkDrag [cdkDragData]="t">
              <app-task-card [tarefa]="t"
                               (changeStatus)="onChangeStatus(t, $event)"
                               (delete)="onDelete(t)"></app-task-card>
            </div>
          </div>
        </div>
      </ng-container>
    </div>

    <div class="modal-backdrop" *ngIf="showForm()" (click)="closeForm()"></div>
    <div class="modal" *ngIf="showForm()" role="dialog" aria-modal="true">
      <div class="modal-header">
        <span>Nova tarefa</span>
        <button class="close" (click)="closeForm()" aria-label="Fechar">×</button>
      </div>
      <div class="modal-body">
        <app-task-form (created)="onCreated($event)"></app-task-form>
      </div>
    </div>
  `,
  styles: [`
    :host { }
    .cal-header { display: flex; align-items: center; justify-content: center; gap: 12px; padding: 12px; }
    .title { font-weight: 700; font-size: 1.6rem; color: #093861; background: #d9ecff; border: 1px solid #9cc3e6; border-radius: 12px; padding: 4px 10px; }
    .badge { margin-left: 8px; background: #eaf3fb; color: #093861; border: 1px solid #dbe8f5; border-radius: 8px; padding: 2px 6px; font-size: 0.8rem; }
    .new-btn { margin-left: auto; background: #0b66c3; color: white; border: none; border-radius: 8px; padding: 8px 12px; cursor: pointer; }
    .status { text-align: center; color: #355b84; }
    .status .error { color: #b00020; }
    .cal-grid { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 8px; padding: 12px; }
    .weekday { font-weight: 600; color: #355b84; text-align: center; }
    .day-cell { min-height: 120px; background: #f7fbff; border: 1px solid #dbe8f5; border-radius: 10px; padding: 8px; display: flex; flex-direction: column; box-sizing: border-box; }
    .day-cell.out { background: #f1f5fa; opacity: 0.7; }
    .date-label { font-size: 1.15rem; font-weight: 700; color: #093861; margin-bottom: 6px; }
    .dropzone { flex: 1; min-height: 80px; border-radius: 8px; padding: 4px; }
    .task { margin-bottom: 6px; }
    .modal-backdrop { position: fixed; inset: 0; background: rgba(0,0,0,0.35); }
    .modal { position: fixed; top: 10%; left: 50%; transform: translateX(-50%); background: #fff; border: 1px solid #dbe8f5; border-radius: 12px; box-shadow: 0 10px 24px rgba(0,0,0,0.2); width: min(720px, 92vw); }
    .modal-header { display: flex; align-items: center; justify-content: space-between; padding: 12px; border-bottom: 1px solid #eef5fb; color: #093861; font-weight: 700; }
    .modal-header .close { background: transparent; border: none; font-size: 1.4rem; cursor: pointer; }
    .modal-body { padding: 12px; }
    @media (max-width: 768px) { .day-cell { min-height: 160px; } }
  `]
})
export class CalendarComponent implements OnInit {
  // Estado de mês/ano atual
  private hoje = new Date();
  month = signal<number>(this.hoje.getMonth() + 1);
  year = signal<number>(this.hoje.getFullYear());

  // Dias gerados para a grid do calendário
  days = computed(() => gerarDiasDoCalendario(this.year(), this.month()));

  // Nomes das semanas (Dom..Sáb) e meses (pt-BR)
  weekDays = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  private monthNames = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
  monthName = computed(() => this.monthNames[this.month() - 1]);

  // Tarefas carregadas do backend
  private api = inject(ApiService);
  private toast = inject(ToastService);
  allTasks = signal<Tarefa[]>([]);
  loading = signal<boolean>(false);
  errorMsg = signal<string | null>(null);
  showForm = signal<boolean>(false);
  dropIds = computed<string[]>(() => this.days()
    .filter(d => d.isCurrentMonth && !!d.date)
    .map(d => 'drop-' + d.date));
  tasksByDate = computed<Record<string, Tarefa[]>>(() => {
    const mapa: Record<string, Tarefa[]> = {};
    for (const t of this.allTasks()) {
      (mapa[t.date] ||= []).push(t);
    }
    return mapa;
  });

  // Efeito: carregar quando month/year mudarem
  ngOnInit(): void {
    console.log('[Calendar] ngOnInit');
    this.loadTasks();
    effect(() => {
      // Recarrega quando mês/ano mudam
      this.loadTasks();
    });
  }

  // Carregar tarefas do mês/ano atual
  private loadTasks(): void {
    const month = this.month();
    const year = this.year();
    console.log('[Calendar] Carregando tarefas', { month, year });
    this.loading.set(true);
    this.errorMsg.set(null);
    this.api.getTasks(month, year).subscribe({
      next: (resp) => {
        if (resp.sucesso) {
          console.log('[Calendar] Tarefas recebidas', { count: resp.data.length, data: resp.data });
          this.allTasks.set(resp.data);
        } else {
          console.error('[Calendar] Resposta sem sucesso', resp);
          this.errorMsg.set('Falha ao carregar tarefas');
        }
        this.loading.set(false);
      },
      error: (err) => {
        console.error('[Calendar] Erro ao buscar tarefas', err);
        this.errorMsg.set('Erro de conexão com a API');
        this.loading.set(false);
      }
    });
  }

  // Navegação de meses
  prevMonth() {
    const m = this.month() - 1;
    if (m < 1) { this.month.set(12); this.year.set(this.year() - 1); }
    else { this.month.set(m); }
  }
  nextMonth() {
    const m = this.month() + 1;
    if (m > 12) { this.month.set(1); this.year.set(this.year() + 1); }
    else { this.month.set(m); }
  }

  // Evento de drop: mover tarefa entre dias
  onDrop(event: CdkDragDrop<Tarefa[]>, targetDate: string) {
    const tarefa = event.item.data as Tarefa | undefined;
    if (!tarefa || !targetDate) { return; }
    if (tarefa.date === targetDate) { return; }

    console.log('[Calendar] Movendo tarefa', { id: tarefa.id, from: tarefa.date, to: targetDate });

    const prevDate = tarefa.date;
    const updated = this.allTasks().map(x => x.id === tarefa.id ? { ...x, date: targetDate } : x);
    this.allTasks.set(updated);

    this.api.updateTask(tarefa.id!, { date: targetDate }).subscribe({
      next: () => {
        console.log('[Calendar] Data atualizada', { id: tarefa.id, to: targetDate });
        this.toast.success('Tarefa movida para ' + targetDate);
      },
      error: (err) => {
        console.error('[Calendar] Falha ao atualizar data, revertendo', err);
        const reverted = this.allTasks().map(x => x.id === tarefa.id ? { ...x, date: prevDate } : x);
        this.allTasks.set(reverted);
        this.toast.error('Falha ao mover tarefa');
      }
    });
  }

  // Inserir tarefa criada no estado local
  onCreated(tarefa: Tarefa) {
    console.log('[Calendar] Tarefa criada via formulário', tarefa);
    const atual = this.allTasks();
    this.allTasks.set([...atual, tarefa]);
    this.closeForm();
    this.toast.success('Tarefa criada');
  }

  // Alterar status da tarefa e persistir
  onChangeStatus(tarefa: Tarefa, status: Tarefa['status']) {
    if (!tarefa.id) return;
    console.log('[Calendar] Mudando status', { id: tarefa.id, status });
    const atual = this.allTasks().map(x => x.id === tarefa.id ? { ...x, status } : x);
    this.allTasks.set(atual);
    this.api.updateTask(tarefa.id!, { status }).subscribe({
      next: () => { console.log('[Calendar] Status atualizado', { id: tarefa.id, status }); },
      error: (err) => { console.error('[Calendar] Falha ao atualizar status', err); }
    });
  }

  // Deletar tarefa e remover do estado local
  onDelete(tarefa: Tarefa) {
    if (!tarefa.id) return;
    console.log('[Calendar] Removendo tarefa', { id: tarefa.id });
    this.api.deleteTask(tarefa.id!).subscribe({
      next: (resp) => {
        if (resp.sucesso) {
          this.allTasks.set(this.allTasks().filter(x => x.id !== tarefa.id));
          console.log('[Calendar] Tarefa removida', { id: tarefa.id });
        }
      },
      error: (err) => { console.error('[Calendar] Falha ao remover tarefa', err); }
    });
  }

  openForm() { this.showForm.set(true); }
  closeForm() { this.showForm.set(false); }
}
