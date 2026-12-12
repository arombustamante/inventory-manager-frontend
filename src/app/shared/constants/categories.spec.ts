import { DEFAULT_CATEGORIES, mergeCategories } from './categories';

describe('mergeCategories', () => {
  it('returns the default categories when there are no products', () => {
    expect(mergeCategories([])).toEqual([...DEFAULT_CATEGORIES]);
  });

  it('adds unknown categories once and does not repeat the default ones', () => {
    const result = mergeCategories([{ category: 'Tools' }, { category: 'Tools' }, { category: 'Dairy' }]);
    expect(result).toEqual([...DEFAULT_CATEGORIES, 'Tools']);
  });
});
