import { CommonModule } from '@angular/common';
import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProductService } from '../../core/services/product.service';
import { toApiError } from '../../core/utils/api-error';
import { PageStateComponent } from '../../shared/components/page-state/page-state.component';
import { CategorySummary, summarizeByCategory } from '../../shared/utils/inventory';

@Component({
  selector: 'app-categories',
  imports: [CommonModule, RouterLink, PageStateComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './categories.component.html',
})
export class CategoriesComponent implements OnInit {
  categories: CategorySummary[] = [];
  loading = true;
  loaded = false;
  error: string | null = null;

  constructor(private productService: ProductService) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.error = null;

    this.productService.getProducts().subscribe({
      next: (products) => {
        this.categories = summarizeByCategory(products).sort((a, b) => a.category.localeCompare(b.category));
        this.loading = false;
        this.loaded = true;
      },
      error: (error) => {
        this.loading = false;
        this.error = toApiError(error).message;
      },
    });
  }
}
