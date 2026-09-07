import { CommonModule } from "@angular/common";
import { Component } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { ProductService } from "../../core/services/product.service";
import { Router } from "@angular/router";
import { Product } from "../../shared/models/products.component";

@Component({
  selector: "app-inventory-add",
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: "./inventory-add.component.html",
})
export class InventoryAddComponent {
  product: Product = {
    name: "",
    category: "",
    stock: 0,
    price: 0.0,
  };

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

  constructor(
    private productService: ProductService,
    private router: Router,
  ) {}

  saveProduct(form: any): void {
    if (form.invalid) {
      form.control.markAllAsTouched();
      return;
    }

    this.productService.createProduct(this.product).subscribe({
      next: () => {
        this.router.navigate(["/inventory"], {
          queryParams: {
            saved: "true",
            name: this.product.name,
          },
        });
      },
      error: (error) => console.error(error),
    });
  }
}
