import { Product } from '../models/product.model';
import { stockStatus, summarizeByCategory } from './inventory';

describe('inventory utils', () => {
  it('classifies the stock at each limit', () => {
    expect([0, 5, 6, 20, 21].map(stockStatus)).toEqual(['low', 'low', 'medium', 'medium', 'healthy']);
  });

  it('adds up each category and sorts by value', () => {
    const products: Product[] = [
      { id: 1, name: 'Milk', category: 'Dairy', stock: 10, price: 2 },
      { id: 2, name: 'Hammer', category: 'Tools', stock: 5, price: 10 },
      { id: 3, name: 'Yogurt', category: 'Dairy', stock: 2, price: 3 },
    ];

    expect(summarizeByCategory(products)).toEqual([
      { category: 'Tools', products: 1, units: 5, value: 50, lowStock: 1 },
      { category: 'Dairy', products: 2, units: 12, value: 26, lowStock: 1 },
    ]);
  });
});
