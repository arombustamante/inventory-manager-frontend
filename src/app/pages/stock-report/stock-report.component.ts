import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProductService } from '../../core/services/product.service';
import { Product } from '../../shared/models/products.component';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-stock-report',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './stock-report.component.html'
})
export class StockReportComponent implements OnInit {

  products: Product[] = [];

  categories: string[] = [
    "Groceries", "Drinks", "Dairy", "Bakery", "Snacks",
    "Cleaning", "Personal Hygiene", "Home Care", "Canned Goods",
    "Cold Cuts", "Grains and Cereals", "Oils and Sauces",
    "Fresh Products", "Pets", "Baby Products", "Pharmacy",
    "Liquor", "Frozen Foods", "Stationery", "Technology"
  ];

  stockByCategory: any[] = [];
  valueByCategory: any[] = [];
  lowStockProducts: Product[] = [];

  constructor(private productService: ProductService) {}

  ngOnInit(): void {
    this.productService.getProducts().subscribe({
      next: (data) => {
        this.products = data;
        this.generateReport();
        this.renderChart();
      },
      error: (err) => console.error(err)
    });
  }

  generateReport(): void {
    this.stockByCategory = this.categories.map(cat => {
      const items = this.products.filter(p => p.category === cat);
      const totalStock = items.reduce((sum, p) => sum + p.stock, 0);
      return { category: cat, totalStock };
    });

    this.valueByCategory = this.categories.map(cat => {
      const items = this.products.filter(p => p.category === cat);
      const totalValue = items.reduce((sum, p) => sum + (p.stock * p.price), 0);
      return { category: cat, totalValue };
    });

    this.lowStockProducts = this.products.filter(p => p.stock <= 5);
  }

  renderChart(): void {
    const ctx = document.getElementById('stockChart') as HTMLCanvasElement;

    new Chart(ctx, {
      type: 'bar',
      data: {
        labels: this.categories,
        datasets: [
          {
            label: 'Total Stock',
            data: this.stockByCategory.map(x => x.totalStock),
            backgroundColor: '#0d6efd'
          },
          {
            label: 'Total Value ($)',
            data: this.valueByCategory.map(x => x.totalValue),
            backgroundColor: '#198754'
          }
        ]
      },
      options: {
        responsive: true,
        plugins: {
          legend: { position: 'top' }
        }
      }
    });
  }
}
