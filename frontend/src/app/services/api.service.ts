// Serviço de integração com a API PHP (CRUD de tarefas)
import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

// Interface de tarefa usada no app
export interface Tarefa {
  id?: number;                 // ID pode não existir ao criar
  title: string;               // Título da tarefa
  description?: string;        // Descrição detalhada
  date: string;                // Data YYYY-MM-DD
  status: 'todo' | 'in_progress' | 'done'; // Status permitido
}

// Resposta da API padronizada
interface ApiResposta<T> {
  sucesso: boolean;
  data: T;
  erro?: { mensagem: string; detalhes?: unknown };
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  // HttpClient injetado para chamadas HTTP
  private http = inject(HttpClient);

  // Base da API: usar URL absoluta para chamar o Apache (evita 404 no dev server)
  private apiBase = 'http://localhost/todo/api';

  // Buscar tarefas do mês/ano informados
  getTasks(month: number, year: number): Observable<ApiResposta<Tarefa[]>> {
    const url = `${this.apiBase}/get_tasks.php?month=${month}&year=${year}`;
    console.log('[ApiService] GET tarefas', { url, month, year });
    return this.http.get<ApiResposta<Tarefa[]>>(url);
  }

  // Criar nova tarefa
  createTask(tarefa: Tarefa): Observable<ApiResposta<Tarefa>> {
    const url = `${this.apiBase}/create_task.php`;
    console.log('[ApiService] POST criar tarefa', { url, tarefa });
    return this.http.post<ApiResposta<Tarefa>>(url, tarefa);
  }

  // Atualizar campos de tarefa existente
  updateTask(id: number, patch: Partial<Tarefa>): Observable<ApiResposta<{ id: number; atualizado: string[] }>> {
    const url = `${this.apiBase}/update_task.php`;
    const body = { id, ...patch };
    console.log('[ApiService] PUT atualizar tarefa', { url, body });
    return this.http.put<ApiResposta<{ id: number; atualizado: string[] }>>(url, body);
  }

  // Remover tarefa por ID
  deleteTask(id: number): Observable<ApiResposta<{ id: number; removido: boolean }>> {
    const url = `${this.apiBase}/delete_task.php?id=${id}`;
    console.log('[ApiService] DELETE remover tarefa', { url, id });
    return this.http.delete<ApiResposta<{ id: number; removido: boolean }>>(url);
  }
}
