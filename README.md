# TODO Calendar Board

Aplicação local de gerenciamento de tarefas com visualização em calendário mensal e arrastar‑e‑soltar entre dias. Frontend em Angular; backend em PHP (XAMPP/Apache + MySQL).

## Stack

- Frontend: Angular 16+, Standalone Components, CDK Drag & Drop, Reactive Forms
- Backend: PHP 8+, Apache (XAMPP)
- Banco: MySQL 8+

## Arquitetura

- Frontend
  - `CalendarComponent`: grade mensal, DnD, modais, toasts
  - `TaskCardComponent`: card com padrões por status e badge
  - `TaskFormComponent`: formulário em modal
  - `ApiService`: integração com API em `http://localhost/todo/api`
  - `ToastService/ToastContainer`: feedback global
- Backend (API PHP)
  - `get_tasks.php`, `create_task.php`, `update_task.php`, `delete_task.php`
  - `setup_db.php` (criação banco/tabela) e `common.php` (conexão)

## Endpoints

- GET `get_tasks.php?month={M}&year={YYYY}` → `{ sucesso, data: Tarefa[] }`
- POST `create_task.php` → `{ sucesso, data: Tarefa }`
- PUT `update_task.php` → `{ sucesso, data: { id, atualizado: string[] } }`
- DELETE `delete_task.php?id={id}` → `{ sucesso, data: { id, removido } }`

## Modelo de Dados

```ts
interface Tarefa {
  id?: number;
  title: string;
  description?: string;
  date: string; // YYYY-MM-DD
  status: 'todo' | 'in_progress' | 'done';
}
```

## Recursos

- Calendário mensal com 7 colunas
- Arrastar e soltar tarefas entre dias (persistência automática)
- Criação de tarefa em modal (campos 40px, borda, Roboto 13px negrito)
- Cores e padrões visuais por status + badge
- Toasts de sucesso/erro
- Logs de integração no frontend

## Instalação (Local)

1. XAMPP: iniciar Apache e MySQL
2. Backend: copie `api` para `c:\xampp\htdocs\todo\api`
3. DB: acesse `http://localhost/todo/api/setup_db.php` para criar banco/tabela
4. Frontend:
   - `cd frontend`
   - `npm ci`
   - `npm start` (será servido em `http://localhost:4200/`)

## Uso

- Navegue pelos meses
- Crie tarefas via “Nova tarefa” (modal)
- Arraste cards para outro dia
- Altere status pelos botões do card

## Boas Práticas

- Validação de inputs no frontend e backend
- Prepared statements no PHP
- Sem segredos em repositório; logs sem dados sensíveis
- Commits semânticos: `feat`, `fix`, `style`, `chore`, etc.

## Próximos Passos (Ideias)

- Filtros por status
- Edição inline de título/descrição
- Busca e paginação em listas grandes
- Proxy Angular para evitar URL absoluta em dev

## Licença

MIT (veja `LICENSE` em seu repositório remoto)
