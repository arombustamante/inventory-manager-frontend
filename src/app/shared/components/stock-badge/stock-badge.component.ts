import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { StockStatus, stockStatus } from '../../utils/inventory';

const ICONS: Record<StockStatus, string> = {
  low: 'bi-exclamation-octagon-fill',
  medium: 'bi-dash-circle-fill',
  healthy: 'bi-check-circle-fill',
};
const LABELS: Record<StockStatus, string> = { low: 'Low', medium: 'Medium', healthy: 'Healthy' };

@Component({
  selector: 'app-stock-badge',
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `<span class="status status-{{ status }}"><i class="bi {{ icon }}" aria-hidden="true"></i>{{ label }}</span>`,
})
export class StockBadgeComponent {
  @Input({ required: true }) stock!: number;

  get status(): StockStatus {
    return stockStatus(this.stock);
  }

  get icon(): string {
    return ICONS[this.status];
  }

  get label(): string {
    return this.stock <= 0 ? 'Out of stock' : LABELS[this.status];
  }
}
