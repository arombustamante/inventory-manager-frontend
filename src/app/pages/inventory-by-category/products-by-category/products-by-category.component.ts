import { CommonModule } from "@angular/common";
import { Component, OnInit } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { Product } from "../../../shared/models/product.model";
import { mergeCategories } from "../../../shared/constants/categories";
import { ProductService } from "../../../core/services/product.service";
import { toApiError } from "../../../core/utils/api-error";

@Component({
  selector: "app-products-by-category",
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: "./products-by-category.component.html",
})
export class ProductsByCategoryComponent implements OnInit {
  products: Product[] = [];
  filteredProducts: Product[] = [];

  categories: string[] = [];
  loading = true;
  loaded = false;
  error: string | null = null;

  selectedCategory: string = "";

  constructor(private productService: ProductService) {}

  ngOnInit(): void {
    this.productService.getProducts().subscribe({
      next: (products) => {
        this.products = products;
        this.categories = mergeCategories(products);
        this.loading = false;
        this.loaded = true;
      },
      error: (error) => {
        this.loading = false;
        this.error = toApiError(error).message;
      },
    });
  }

  filterByCategory(): void {
    this.filteredProducts = this.products.filter(
      (p) => p.category === this.selectedCategory,
    );
  }
}
