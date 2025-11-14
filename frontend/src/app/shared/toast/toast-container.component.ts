import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService } from './toast.service';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="toast-container">
      <div class="toast" *ngFor="let t of svc.toasts()" [class.success]="t.type==='success'" [class.error]="t.type==='error'" [class.info]="t.type==='info'">
        <span class="msg">{{ t.message }}</span>
        <div class="actions">
          <button *ngIf="t.action" (click)="t.action?.()">{{ t.actionLabel || 'Ação' }}</button>
          <button class="close" (click)="svc.dismiss(t.id)">×</button>
        </div>
      </div>
    </div>
  `,
  styles: [
    `.toast-container{position:fixed;top:16px;right:16px;z-index:1000;display:flex;flex-direction:column;gap:8px}`,
    `.toast{background:#f7fbff;border:1px solid #dbe8f5;border-left-width:6px;border-radius:8px;padding:8px 10px;display:flex;align-items:center;gap:12px;min-width:260px}`,
    `.toast.success{border-left-color:#79d8b8}`,
    `.toast.error{border-left-color:#e57373}`,
    `.toast.info{border-left-color:#8fb3f4}`,
    `.msg{color:#093861}`,
    `.actions{margin-left:auto;display:flex;gap:6px}`,
    `.actions button{border:none;background:#eaf3fb;color:#093861;padding:4px 8px;border-radius:6px;cursor:pointer}`,
    `.actions .close{background:transparent;font-weight:bold}`,
  ]
})
export class ToastContainerComponent {
  constructor(public svc: ToastService) {}
}

