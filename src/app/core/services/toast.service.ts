import { Injectable, signal } from '@angular/core';

/** Short confirmation message. It lives in the layout, so it stays visible after changing page. */
@Injectable({ providedIn: 'root' })
export class ToastService {
  readonly message = signal<string | null>(null);
  private timer?: ReturnType<typeof setTimeout>;

  show(message: string): void {
    clearTimeout(this.timer);
    this.message.set(message);
    this.timer = setTimeout(() => this.message.set(null), 4000);
  }

  hide(): void {
    clearTimeout(this.timer);
    this.message.set(null);
  }
}
