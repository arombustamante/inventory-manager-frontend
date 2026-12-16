import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ProductRequest } from '../../models/product.model';
import { ProductFormComponent } from './product-form.component';

describe('ProductFormComponent', () => {
  let fixture: ComponentFixture<ProductFormComponent>;
  let saved: ProductRequest[];

  beforeEach(() => TestBed.configureTestingModule({ providers: [provideRouter([])] }));

  const submitWith = async (product: ProductRequest) => {
    fixture = TestBed.createComponent(ProductFormComponent);
    fixture.componentInstance.product = product;
    saved = [];
    fixture.componentInstance.save.subscribe((value) => saved.push(value));
    fixture.detectChanges();
    // ngModel writes its values asynchronously.
    await fixture.whenStable();
    fixture.nativeElement.querySelector('button[type=submit]').click();
    fixture.detectChanges();
  };

  const valid: ProductRequest = { name: 'Hammer', category: 'Tools', stock: 5, price: 9.99 };

  it('emits a valid product without extra spaces, even with an unknown category', async () => {
    await submitWith({ ...valid, name: ' Hammer ' });
    expect(saved).toEqual([valid]);
  });

  const invalid: [string, Partial<ProductRequest>][] = [
    ['a blank name', { name: '   ' }],
    ['a name over 100 characters', { name: 'a'.repeat(101) }],
    ['an empty category', { category: '' }],
    ['a stock with decimals', { stock: 1.5 }],
    ['a negative stock', { stock: -1 }],
    ['a price with 3 decimals', { price: 1.999 }],
  ];

  invalid.forEach(([name, change]) =>
    it(`rejects ${name}`, async () => {
      await submitWith({ ...valid, ...change });
      expect(saved).toEqual([]);
      expect(fixture.nativeElement.querySelectorAll('.text-danger').length).toBe(1);
    }),
  );
});
