import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output, ChangeDetectionStrategy } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiError } from '../../../core/utils/api-error';
import { mergeCategories } from '../../constants/categories';
import { ProductRequest } from '../../models/product.model';
import { StockBadgeComponent } from '../stock-badge/stock-badge.component';

/** Form used to create and edit products. Its rules match ProductRequest in the API. */
@Component({
  selector: 'app-product-form',
  imports: [CommonModule, FormsModule, RouterLink, StockBadgeComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './product-form.component.html',
})
export class ProductFormComponent implements OnInit {
  @Input() product: ProductRequest = { name: '', category: '', stock: 0, price: 0 };
  @Input() submitLabel = 'Save Product';
  @Input() saving = false;
  @Input() error: ApiError | null = null;
  @Output() save = new EventEmitter<ProductRequest>();

  model!: ProductRequest;
  categories: string[] = [];

  ngOnInit(): void {
    const { name, category, stock, price } = this.product;
    this.model = { name, category, stock, price };
    this.categories = mergeCategories([this.product]);
  }

  submit(form: NgForm): void {
    if (form.invalid) {
      form.control.markAllAsTouched();
      return;
    }
    this.save.emit({ ...this.model, name: this.model.name.trim() });
  }
}
