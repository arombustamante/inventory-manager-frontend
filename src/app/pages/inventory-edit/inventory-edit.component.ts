import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ProductService } from '../../core/services/product.service';
import { ApiError, toApiError } from '../../core/utils/api-error';
import { ProductFormComponent } from '../../shared/components/product-form/product-form.component';
import { Product, ProductRequest } from '../../shared/models/product.model';

@Component({
  selector: 'app-inventory-edit',
  standalone: true,
  imports: [CommonModule, RouterLink, ProductFormComponent],
  templateUrl: './inventory-edit.component.html',
})
export class InventoryEditComponent implements OnInit, OnDestroy {
  product: Product | null = null;
  loadError: string | null = null;
  saving = false;
  error: ApiError | null = null;
  updatedSuccessfully = false;

  private redirectTimer?: ReturnType<typeof setTimeout>;

  constructor(
    private route: ActivatedRoute,
    private productService: ProductService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));

    this.productService.getProductById(id).subscribe({
      next: (product) => (this.product = product),
      error: (error) => (this.loadError = toApiError(error).message),
    });
  }

  ngOnDestroy(): void {
    clearTimeout(this.redirectTimer);
  }

  updateProduct(request: ProductRequest): void {
    if (!this.product) return;

    this.saving = true;
    this.error = null;

    this.productService.updateProduct(this.product.id, request).subscribe({
      next: (updated) => {
        this.product = updated;
        this.updatedSuccessfully = true;
        // Leave the message on screen for a moment before going back to the list.
        this.redirectTimer = setTimeout(() => this.router.navigate(['/products']), 1500);
      },
      error: (error) => {
        this.saving = false;
        this.error = toApiError(error);
      },
    });
  }
}
