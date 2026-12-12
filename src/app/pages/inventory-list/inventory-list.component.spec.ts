import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { of } from 'rxjs';
import { ProductService } from '../../core/services/product.service';
import { InventoryListComponent } from './inventory-list.component';

describe('InventoryListComponent', () => {
  const toast = (harness: RouterTestingHarness) =>
    harness.routeNativeElement?.parentElement?.querySelector('.toast-body')?.textContent ?? null;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: 'products', component: InventoryListComponent }]),
        { provide: ProductService, useValue: { getProducts: () => of([]) } },
      ],
    });
  });

  it('shows the success message once and removes it from the URL', async () => {
    const harness = await RouterTestingHarness.create('/products?saved=true&name=Hammer');
    // Let the navigation that cleans the URL finish. whenStable() would also wait for the message to hide.
    await new Promise((resolve) => setTimeout(resolve, 50));
    harness.detectChanges();

    expect(toast(harness)).toContain('Hammer');
    expect(TestBed.inject(Router).url).toBe('/products');
  });

  it('shows no message when no product was just created', async () => {
    const harness = await RouterTestingHarness.create('/products');
    harness.detectChanges();

    expect(toast(harness)).toBeNull();
  });
});
