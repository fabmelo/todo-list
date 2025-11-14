import { Injectable, signal } from '@angular/core';

export type ToastType = 'success' | 'error' | 'info';
export interface Toast {
  id: number;
  message: string;
  type: ToastType;
  actionLabel?: string;
  action?: () => void;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private _toasts = signal<Toast[]>([]);
  private seq = 1;

  toasts() { return this._toasts(); }

  show(message: string, type: ToastType = 'info', actionLabel?: string, action?: () => void) {
    const id = this.seq++;
    const toast: Toast = { id, message, type, actionLabel, action };
    this._toasts.set([...this._toasts(), toast]);
    setTimeout(() => this.dismiss(id), 5000);
  }

  success(message: string) { this.show(message, 'success'); }
  error(message: string) { this.show(message, 'error'); }
  info(message: string) { this.show(message, 'info'); }

  dismiss(id: number) {
    this._toasts.set(this._toasts().filter(t => t.id !== id));
  }
}

