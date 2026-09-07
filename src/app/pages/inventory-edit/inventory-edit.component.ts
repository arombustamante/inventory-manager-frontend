import { Component, OnInit } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { ProductService } from "../../core/services/product.service";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { Product } from "../../shared/models/products.component";

declare var bootstrap: any;

@Component({
  selector: "app-inventory-edit",
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: "./inventory-edit.component.html",
})
export class InventoryEditComponent implements OnInit {
  updatedSuccessfully = false;

  product: Product = {
    id: undefined,
    name: "",
    category: "",
    stock: 0,
    price: 0,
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
    private route: ActivatedRoute,
    private productService: ProductService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get("id"));

    this.productService.getProductById(id).subscribe({
      next: (data) => (this.product = data),
      error: (err) => console.error(err),
    });
  }

  updateProduct(): void {
    if (!this.product.id) return;

    this.productService.updateProduct(this.product.id, this.product).subscribe({
      next: () => {
        // Activar toast
        this.updatedSuccessfully = true;

        // Ocultar después de 2 segundos
        setTimeout(() => {
          this.updatedSuccessfully = false;
          this.router.navigate(["/products"]);
        }, 2000);
      },
      error: (err) => console.error(err),
    });
  }
}
