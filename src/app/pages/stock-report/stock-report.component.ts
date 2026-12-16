import { CommonModule, formatCurrency, formatNumber } from '@angular/common';
import { ChangeDetectorRef, Component, ElementRef, OnDestroy, OnInit, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BarController, BarElement, CategoryScale, Chart, LinearScale, Tooltip } from 'chart.js';
import { ProductService } from '../../core/services/product.service';
import { toApiError } from '../../core/utils/api-error';
import { PageStateComponent } from '../../shared/components/page-state/page-state.component';
import { CategorySummary, sumBy, summarizeByCategory } from '../../shared/utils/inventory';

Chart.register(BarController, BarElement, CategoryScale, LinearScale, Tooltip);

@Component({
  selector: 'app-stock-report',
  imports: [CommonModule, RouterLink, PageStateComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './stock-report.component.html',
})
export class StockReportComponent implements OnInit, OnDestroy {
  @ViewChild('valueChart') valueChart?: ElementRef<HTMLCanvasElement>;
  @ViewChild('unitsChart') unitsChart?: ElementRef<HTMLCanvasElement>;

  loading = true;
  loaded = false;
  error: string | null = null;

  summary: CategorySummary[] = [];
  totals = { products: 0, units: 0, value: 0 };

  private charts: Chart[] = [];
  private destroyed = false;

  constructor(
    private productService: ProductService,
    private changeDetector: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.load();
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.charts.forEach((chart) => chart.destroy());
  }

  /** Every category keeps the same bar thickness, so the chart grows with the list. */
  get chartHeight(): number {
    return this.summary.length * 34 + 40;
  }

  load(): void {
    this.loading = true;
    this.error = null;

    this.productService.getProducts().subscribe({
      next: (products) => {
        if (this.destroyed) return;
        this.summary = summarizeByCategory(products);
        this.totals = {
          products: products.length,
          units: sumBy(this.summary, (s) => s.units),
          value: sumBy(this.summary, (s) => s.value),
        };
        this.loading = false;
        this.loaded = true;
        // The canvases are inside an @if, so render them before drawing the charts.
        this.changeDetector.detectChanges();
        this.renderCharts();
      },
      error: (error) => {
        this.loading = false;
        this.error = toApiError(error).message;
      },
    });
  }

  private renderCharts(): void {
    if (!this.valueChart || !this.unitsChart) return;

    const byUnits = [...this.summary].sort((a, b) => b.units - a.units);
    this.charts = [
      this.createBarChart(this.valueChart, this.summary, (s) => s.value, (n) =>
        formatCurrency(n, 'en-US', '$', 'USD', '1.0-2'),
      ),
      this.createBarChart(this.unitsChart, byUnits, (s) => s.units, (n) => formatNumber(n, 'en-US')),
    ];
  }

  private createBarChart(
    canvas: ElementRef<HTMLCanvasElement>,
    items: CategorySummary[],
    value: (item: CategorySummary) => number,
    format: (value: number) => string,
  ): Chart {
    const styles = getComputedStyle(document.documentElement);
    const color = (name: string) => styles.getPropertyValue(name).trim();

    return new Chart(canvas.nativeElement, {
      type: 'bar',
      data: {
        labels: items.map((item) => item.category),
        datasets: [
          { data: items.map(value), backgroundColor: color('--accent'), borderRadius: 4, barThickness: 16 },
        ],
      },
      options: {
        indexAxis: 'y',
        maintainAspectRatio: false,
        interaction: { mode: 'index', axis: 'y', intersect: false },
        plugins: {
          tooltip: { displayColors: false, callbacks: { label: (item) => format(Number(item.raw)) } },
        },
        scales: {
          x: {
            beginAtZero: true,
            border: { display: false },
            grid: { color: color('--line') },
            ticks: { color: color('--ink-2'), maxTicksLimit: 5, callback: (tick) => format(Number(tick)) },
          },
          y: {
            border: { display: false },
            grid: { display: false },
            ticks: { color: color('--ink'), autoSkip: false },
          },
        },
      },
    });
  }
}
