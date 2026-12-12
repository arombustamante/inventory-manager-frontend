import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { ProductService } from '../../core/services/product.service';
import { ApiError, toApiError } from '../../core/utils/api-error';
import { ProductFormComponent } from '../../shared/components/product-form/product-form.component';
import { ProductRequest } from '../../shared/models/product.model';

@Component({
  selector: 'app-inventory-add',
  standalone: true,
  imports: [ProductFormComponent],
  templateUrl: './inventory-add.component.html',
})
export class InventoryAddComponent {
  saving = false;
  error: ApiError | null = null;

  constructor(
    private productService: ProductService,
    private router: Router,
  ) {}

  saveProduct(product: ProductRequest): void {
    this.saving = true;
    this.error = null;

    this.productService.createProduct(product).subscribe({
      next: (created) => {
        this.router.navigate(['/products'], {
          queryParams: { saved: 'true', name: created.name },
        });
      },
      error: (error) => {
        this.saving = false;
        this.error = toApiError(error);
      },
    });
  }
}
