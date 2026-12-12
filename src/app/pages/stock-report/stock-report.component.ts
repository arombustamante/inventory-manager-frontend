import { CommonModule } from '@angular/common';
import {
  ChangeDetectorRef,
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  ViewChild,
} from '@angular/core';
import { BarController, BarElement, CategoryScale, Chart, LinearScale, Tooltip } from 'chart.js';
import { ProductService } from '../../core/services/product.service';
import { toApiError } from '../../core/utils/api-error';
import { mergeCategories } from '../../shared/constants/categories';
import { Product } from '../../shared/models/product.model';

Chart.register(BarController, BarElement, CategoryScale, LinearScale, Tooltip);

interface CategorySummary {
  category: string;
  totalStock: number;
  totalValue: number;
}

@Component({
  selector: 'app-stock-report',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './stock-report.component.html',
})
export class StockReportComponent implements OnInit, OnDestroy {
  @ViewChild('stockChart') stockChart?: ElementRef<HTMLCanvasElement>;
  @ViewChild('valueChart') valueChart?: ElementRef<HTMLCanvasElement>;

  loading = true;
  loaded = false;
  error: string | null = null;

  summary: CategorySummary[] = [];
  lowStockProducts: Product[] = [];

  private charts: Chart[] = [];
  private destroyed = false;

  constructor(
    private productService: ProductService,
    private changeDetector: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.productService.getProducts().subscribe({
      next: (products) => {
        if (this.destroyed) return;
        this.generateReport(products);
        this.loading = false;
        this.loaded = true;
        // The canvases are inside an *ngIf, so render them before drawing the charts.
        this.changeDetector.detectChanges();
        this.renderCharts();
      },
      error: (error) => {
        this.loading = false;
        this.error = toApiError(error).message;
      },
    });
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.charts.forEach((chart) => chart.destroy());
  }

  private generateReport(products: Product[]): void {
    this.summary = mergeCategories(products)
      .map((category) => ({ category, items: products.filter((p) => p.category === category) }))
      .filter(({ items }) => items.length > 0)
      .map(({ category, items }) => ({
        category,
        totalStock: items.reduce((sum, p) => sum + p.stock, 0),
        totalValue: items.reduce((sum, p) => sum + p.stock * p.price, 0),
      }));

    this.lowStockProducts = products.filter((p) => p.stock <= 5);
  }

  private renderCharts(): void {
    if (!this.stockChart || !this.valueChart) return;

    this.charts = [
      this.createBarChart(this.stockChart, 'Total Stock', this.summary.map((s) => s.totalStock), '#0d6efd'),
      this.createBarChart(this.valueChart, 'Total Value ($)', this.summary.map((s) => s.totalValue), '#198754'),
    ];
  }

  private createBarChart(
    canvas: ElementRef<HTMLCanvasElement>,
    label: string,
    data: number[],
    color: string,
  ): Chart {
    return new Chart(canvas.nativeElement, {
      type: 'bar',
      data: {
        labels: this.summary.map((s) => s.category),
        datasets: [{ label, data, backgroundColor: color, maxBarThickness: 48 }],
      },
      options: { responsive: true, scales: { y: { beginAtZero: true } } },
    });
  }
}
