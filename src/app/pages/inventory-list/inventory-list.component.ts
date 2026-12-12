import { CommonModule } from "@angular/common";
import { Component, OnInit } from "@angular/core";
import { ActivatedRoute, Router, RouterLink } from "@angular/router";
import { Product } from "../../shared/models/product.model";
import { ProductService } from "../../core/services/product.service";
import { toApiError } from "../../core/utils/api-error";

@Component({
  selector: "app-inventory-list",
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: "./inventory-list.component.html",
})
export class InventoryListComponent implements OnInit {
  
  products: Product[] = [];
  loading = true;
  loaded = false;
  error: string | null = null;
  savedSuccessfully = false;

  addedProductName: string | null = null;

  constructor(
    private productService: ProductService,
    private route: ActivatedRoute,
    private router: Router,
  ) {}

  ngOnInit(): void {
    const params = this.route.snapshot.queryParamMap;

    if (params.get("saved") === "true") {
      this.savedSuccessfully = true;
      this.addedProductName = params.get("name");

      setTimeout(() => {
        this.savedSuccessfully = false;
      }, 3000);

      // Clean the URL so the message does not appear again when the page is reloaded.
      this.router.navigate([], { relativeTo: this.route, queryParams: {}, replaceUrl: true });
    }

    this.loadProducts();
  }

  loadProducts(): void {
    this.productService.getProducts().subscribe({
      next: (products) => {
        this.products = products;
        this.loading = false;
        this.loaded = true;
        // The current page can disappear after deleting its last product.
        this.currentPage = Math.min(this.currentPage, Math.max(this.totalPages, 1));
      },
      error: (error) => {
        this.loading = false;
        this.error = toApiError(error).message;
      },
    });
  }

  currentPage = 1;
  pageSize = 5;

  get totalPages(): number {
    return Math.ceil(this.products.length / this.pageSize);
  }

  get paginatedProducts(): Product[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.products.slice(start, start + this.pageSize);
  }

  changePage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }

  productToDelete: Product | null = null;

  openDeleteModal(product: Product) {
    this.productToDelete = product;
  }

  confirmDelete() {
    if (!this.productToDelete) return;

    this.error = null;
    this.productService.deleteProduct(this.productToDelete.id).subscribe({
      next: () => {
        this.loadProducts();
        this.productToDelete = null;
      },
      error: (error) => (this.error = toApiError(error).message),
    });
  }
}
