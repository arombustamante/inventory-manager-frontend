import { CommonModule } from '@angular/common';
import { Component, DestroyRef, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ProductService } from '../../core/services/product.service';
import { ToastService } from '../../core/services/toast.service';
import { toApiError } from '../../core/utils/api-error';
import { PageStateComponent } from '../../shared/components/page-state/page-state.component';
import { StockBadgeComponent } from '../../shared/components/stock-badge/stock-badge.component';
import { Product } from '../../shared/models/product.model';
import { stockStatus } from '../../shared/utils/inventory';

type SortKey = 'name' | 'category' | 'stock' | 'price';

@Component({
  selector: 'app-inventory-list',
  imports: [CommonModule, FormsModule, RouterLink, PageStateComponent, StockBadgeComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './inventory-list.component.html',
})
export class InventoryListComponent implements OnInit {
  readonly columns: { key: SortKey; label: string; numeric: boolean }[] = [
    { key: 'name', label: 'Product', numeric: false },
    { key: 'category', label: 'Category', numeric: false },
    { key: 'stock', label: 'Stock', numeric: true },
    { key: 'price', label: 'Price', numeric: true },
  ];
  readonly pageSize = 10;

  products: Product[] = [];
  /** Products that match the filters, already sorted. */
  matches: Product[] = [];
  categories: string[] = [];
  loading = true;
  loaded = false;
  error: string | null = null;
  deleteError: string | null = null;

  // The filters live in the URL, so a filtered list can be linked and reloaded.
  search = '';
  category = '';
  status = '';

  sortKey: SortKey = 'name';
  ascending = true;
  currentPage = 1;
  productToDelete: Product | null = null;

  private readonly destroyRef = inject(DestroyRef);

  constructor(
    private productService: ProductService,
    private toast: ToastService,
    private route: ActivatedRoute,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      this.search = params.get('q') ?? '';
      this.category = params.get('category') ?? '';
      this.status = params.get('status') ?? '';
      this.currentPage = 1;
      this.updateMatches();
    });

    this.loadProducts();
  }

  loadProducts(): void {
    this.loading = !this.loaded;
    this.error = null;

    this.productService.getProducts().subscribe({
      next: (products) => {
        this.products = products;
        this.loading = false;
        this.loaded = true;
        this.updateMatches();
      },
      error: (error) => {
        this.loading = false;
        this.error = toApiError(error).message;
      },
    });
  }

  get hasFilters(): boolean {
    return !!(this.search || this.category || this.status);
  }

  applyFilters(): void {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        q: this.search || null,
        category: this.category || null,
        status: this.status || null,
      },
      replaceUrl: true,
    });
  }

  clearFilters(): void {
    this.search = this.category = this.status = '';
    this.applyFilters();
  }

  sortBy(key: SortKey): void {
    this.ascending = key === this.sortKey ? !this.ascending : true;
    this.sortKey = key;
    this.currentPage = 1;
    this.updateMatches();
  }

  ariaSort(key: SortKey): string {
    if (key !== this.sortKey) return 'none';
    return this.ascending ? 'ascending' : 'descending';
  }

  get totalPages(): number {
    return Math.max(Math.ceil(this.matches.length / this.pageSize), 1);
  }

  get firstIndex(): number {
    return (this.currentPage - 1) * this.pageSize;
  }

  get pageProducts(): Product[] {
    return this.matches.slice(this.firstIndex, this.firstIndex + this.pageSize);
  }

  changePage(page: number): void {
    this.currentPage = Math.min(Math.max(page, 1), this.totalPages);
  }

  confirmDelete(): void {
    const product = this.productToDelete;
    if (!product) return;

    this.deleteError = null;
    this.productService.deleteProduct(product.id).subscribe({
      next: () => {
        this.toast.show(`${product.name} was deleted.`);
        this.loadProducts();
      },
      error: (error) => (this.deleteError = toApiError(error).message),
    });
  }

  private updateMatches(): void {
    const text = this.search.trim().toLowerCase();
    const direction = this.ascending ? 1 : -1;

    // Keep the chosen category as an option even after deleting its last product.
    const inUse = this.products.map((p) => p.category).concat(this.category || []);
    this.categories = [...new Set(inUse)].sort((a, b) => a.localeCompare(b));

    this.matches = this.products
      .filter(
        (p) =>
          (!text || p.name.toLowerCase().includes(text)) &&
          (!this.category || p.category === this.category) &&
          (!this.status || stockStatus(p.stock) === this.status),
      )
      .sort((a, b) => direction * this.compare(a[this.sortKey], b[this.sortKey]));

    // The current page can disappear after deleting its last product.
    this.changePage(this.currentPage);
  }

  private compare(a: string | number, b: string | number): number {
    return typeof a === 'number' && typeof b === 'number' ? a - b : String(a).localeCompare(String(b));
  }
}
