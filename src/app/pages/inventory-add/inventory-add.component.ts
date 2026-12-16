import { Component, ChangeDetectionStrategy } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ProductService } from '../../core/services/product.service';
import { ToastService } from '../../core/services/toast.service';
import { ApiError, toApiError } from '../../core/utils/api-error';
import { ProductFormComponent } from '../../shared/components/product-form/product-form.component';
import { ProductRequest } from '../../shared/models/product.model';

@Component({
  selector: 'app-inventory-add',
  imports: [RouterLink, ProductFormComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './inventory-add.component.html',
})
export class InventoryAddComponent {
  saving = false;
  error: ApiError | null = null;

  constructor(
    private productService: ProductService,
    private toast: ToastService,
    private router: Router,
  ) {}

  saveProduct(product: ProductRequest): void {
    this.saving = true;
    this.error = null;

    this.productService.createProduct(product).subscribe({
      next: (created) => {
        this.toast.show(`${created.name} was added.`);
        this.router.navigate(['/products']);
      },
      error: (error) => {
        this.saving = false;
        this.error = toApiError(error);
      },
    });
  }
}
