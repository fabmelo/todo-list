import { Component, OnInit } from '@angular/core';
import { CalendarComponent } from './components/calendar/calendar.component';
import { ToastContainerComponent } from './shared/toast/toast-container.component';

@Component({
  selector: 'app-root',
  imports: [CalendarComponent, ToastContainerComponent],
  template: `
    <header class="app-header">
      <h1>TODO Calendar Board</h1>
      <p>Organize suas tarefas por dia com arrastar e soltar.</p>
    </header>
    <main class="app-main">
      <app-calendar></app-calendar>
    </main>
    <app-toast-container></app-toast-container>
  `,
  styles: [
    `:host { display: block; min-height: 100vh; background: #eaf3fb; font-family: 'Roboto', Arial, sans-serif; }`,
    `.app-header { text-align: center; padding: 12px; color: #093861; }`,
    `.app-main { margin: 0 auto; overflow-x: auto; padding-bottom: 16px; }`,
  ],
})
export class App implements OnInit {
  ngOnInit(): void {
    console.log('[App] Inicializado');
  }
}
