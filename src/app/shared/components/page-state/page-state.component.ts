import { NgIf } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';

/** Loading and error messages for the screens that read data from the API. */
@Component({
  selector: 'app-page-state',
  standalone: true,
  imports: [NgIf],
  template: `
    <div *ngIf="loading" class="panel empty-state" role="status">
      <span class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>Loading...
    </div>
    <div *ngIf="error" class="alert alert-danger d-flex align-items-center gap-3" role="alert">
      <span class="flex-grow-1">{{ error }}</span>
      <button type="button" class="btn btn-sm btn-outline-danger" (click)="retry.emit()">Try again</button>
    </div>
  `,
})
export class PageStateComponent {
  @Input() loading = false;
  @Input() error: string | null = null;
  @Output() retry = new EventEmitter<void>();
}
