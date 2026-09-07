import { CommonModule } from "@angular/common";
import { Component, OnInit } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { Product } from "../../../shared/models/products.component";
import { ProductService } from "../../../core/services/product.service";

@Component({
  selector: "app-products-by-category",
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: "./products-by-category.component.html",
})
export class ProductsByCategoryComponent implements OnInit {
  products: Product[] = [];
  filteredProducts: Product[] = [];

  categories: string[] = [
    "Groceries",
    "Drinks",
    "Dairy",
    "Bakery",
    "Snacks",
    "Cleaning",
    "Personal Hygiene",
    "Home Care",
    "Canned Goods",
    "Cold Cuts",
    "Grains and Cereals",
    "Oils and Sauces",
    "Fresh Products",
    "Pets",
    "Baby Products",
    "Pharmacy",
    "Liquor",
    "Frozen Foods",
    "Stationery",
    "Technology",
  ];

  selectedCategory: string = "";

  constructor(private productService: ProductService) {}

  ngOnInit(): void {
    this.productService.getProducts().subscribe({
      next: (data) => (this.products = data),
      error: (error) => console.error(error),
    });
  }

  filterByCategory(): void {
    this.filteredProducts = this.products.filter(
      (p) => p.category === this.selectedCategory,
    );
  }
}
