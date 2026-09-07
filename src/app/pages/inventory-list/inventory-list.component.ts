import { CommonModule } from "@angular/common";
import { Component, OnInit } from "@angular/core";
import { ActivatedRoute, RouterLink } from "@angular/router";
import { Product } from "../../shared/models/products.component";
import { ProductService } from "../../core/services/product.service";

@Component({
  selector: "app-inventory-list",
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: "./inventory-list.component.html",
})
export class InventoryListComponent implements OnInit {
  
  products: Product[] = [];
  savedSuccessfully = false;

  addedProductName: string | null = null;

  constructor(
    private productService: ProductService,
    private route: ActivatedRoute,
  ) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      this.savedSuccessfully = params["saved"] === "true";

      if (this.savedSuccessfully) {
        this.addedProductName = params["name"] || null;

        setTimeout(() => {
          this.savedSuccessfully = false;
        }, 3000);
      }
    });

    this.loadProducts();
  }

  loadProducts(): void {
    this.productService.getProducts().subscribe({
      next: (data) => (this.products = data),
      error: (error) => console.error(error),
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

  openDeleteModal(emp: Product) {
    this.productToDelete = emp;
  }

  confirmDelete() {
    if (!this.productToDelete) return;

    this.productService.deleteProduct(this.productToDelete.id!).subscribe({
      next: () => {
        this.loadProducts();
        this.productToDelete = null;
      },
      error: (err) => console.error(err),
    });
  }
}
