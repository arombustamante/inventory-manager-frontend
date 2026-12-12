import { Product } from '../models/product.model';

export type StockStatus = 'low' | 'medium' | 'healthy';

/** Products with this stock or less need restocking. */
export const LOW_STOCK = 5;
const MEDIUM_STOCK = 20;

export function stockStatus(stock: number): StockStatus {
  if (stock <= LOW_STOCK) return 'low';
  return stock <= MEDIUM_STOCK ? 'medium' : 'healthy';
}

export interface CategorySummary {
  category: string;
  products: number;
  units: number;
  value: number;
  lowStock: number;
}

/** Totals of each category that has products, from highest to lowest value. */
export function summarizeByCategory(products: Product[]): CategorySummary[] {
  const summaries = new Map<string, CategorySummary>();

  for (const { category, stock, price } of products) {
    const summary = summaries.get(category) ?? { category, products: 0, units: 0, value: 0, lowStock: 0 };
    summary.products += 1;
    summary.units += stock;
    summary.value += stock * price;
    summary.lowStock += stockStatus(stock) === 'low' ? 1 : 0;
    summaries.set(category, summary);
  }

  return [...summaries.values()].sort((a, b) => b.value - a.value);
}

export function sumBy<T>(items: T[], value: (item: T) => number): number {
  return items.reduce((total, item) => total + value(item), 0);
}
