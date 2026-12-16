import { CommonModule } from '@angular/common';
import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProductService } from '../../core/services/product.service';
import { toApiError } from '../../core/utils/api-error';
import { PageStateComponent } from '../../shared/components/page-state/page-state.component';
import { StockBadgeComponent } from '../../shared/components/stock-badge/stock-badge.component';
import { Product } from '../../shared/models/product.model';
import { CategorySummary, stockStatus, sumBy, summarizeByCategory } from '../../shared/utils/inventory';

@Component({
  selector: 'app-dashboard',
  imports: [CommonModule, RouterLink, PageStateComponent, StockBadgeComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './dashboard.component.html',
})
export class DashboardComponent implements OnInit {
  products: Product[] = [];
  loading = true;
  loaded = false;
  error: string | null = null;

  units = 0;
  value = 0;
  categoryCount = 0;
  lowStock: Product[] = [];
  topCategories: CategorySummary[] = [];
  latest: Product[] = [];

  constructor(private productService: ProductService) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.error = null;

    this.productService.getProducts().subscribe({
      next: (products) => {
        const categories = summarizeByCategory(products);
        this.products = products;
        this.units = sumBy(categories, (c) => c.units);
        this.value = sumBy(categories, (c) => c.value);
        this.categoryCount = categories.length;
        this.topCategories = categories.slice(0, 6);
        this.lowStock = products
          .filter((p) => stockStatus(p.stock) === 'low')
          .sort((a, b) => a.stock - b.stock);
        this.latest = [...products].sort((a, b) => b.id - a.id).slice(0, 5);
        this.loading = false;
        this.loaded = true;
      },
      error: (error) => {
        this.loading = false;
        this.error = toApiError(error).message;
      },
    });
  }

  /** Bar length compared with the category of highest value. */
  barWidth(summary: CategorySummary): number {
    const highest = this.topCategories[0].value;
    return highest > 0 ? (summary.value / highest) * 100 : 0;
  }
}
