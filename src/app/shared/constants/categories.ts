import { Product } from '../models/product.model';

export const DEFAULT_CATEGORIES: readonly string[] = [
  'Groceries',
  'Drinks',
  'Dairy',
  'Bakery',
  'Snacks',
  'Cleaning',
  'Personal Hygiene',
  'Home Care',
  'Canned Goods',
  'Cold Cuts',
  'Grains and Cereals',
  'Oils and Sauces',
  'Fresh Products',
  'Pets',
  'Baby Products',
  'Pharmacy',
  'Liquor',
  'Frozen Foods',
  'Stationery',
  'Technology',
];

/**
 * The API accepts any category text, so products created outside this app can use
 * categories that are not in the default list. This adds them so they are never hidden.
 */
export function mergeCategories(products: Pick<Product, 'category'>[]): string[] {
  const used = products.map((product) => product.category).filter((category) => !!category);
  return [...new Set([...DEFAULT_CATEGORIES, ...used])];
}
