import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { of } from 'rxjs';
import { ProductService } from '../../core/services/product.service';
import { Product } from '../../shared/models/product.model';
import { InventoryListComponent } from './inventory-list.component';

describe('InventoryListComponent', () => {
  let stored: Product[];
  let harness: RouterTestingHarness;
  let component: InventoryListComponent;

  const product = (id: number, name: string, category: string, stock: number): Product => ({
    id, name, category, stock, price: id,
  });

  const open = async (url: string) => {
    harness = await RouterTestingHarness.create();
    component = await harness.navigateByUrl(url, InventoryListComponent);
  };
  const names = () => component.pageProducts.map((p) => p.name);

  beforeEach(() => {
    stored = [
      product(1, 'Milk', 'Dairy', 48),
      product(2, 'Hammer', 'Tools', 3),
      product(3, 'Yogurt', 'Dairy', 4),
    ];
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: 'products', component: InventoryListComponent }]),
        {
          provide: ProductService,
          useValue: {
            getProducts: () => of([...stored]),
            deleteProduct: (id: number) => {
              stored = stored.filter((p) => p.id !== id);
              return of(undefined);
            },
          },
        },
      ],
    });
  });

  it('reads the filters from the URL', async () => {
    await open('/products?category=Dairy&status=low');
    expect(names()).toEqual(['Yogurt']);
  });

  it('writes the filters to the URL and clears them', async () => {
    await open('/products');
    component.search = 'ham';
    component.applyFilters();
    await harness.fixture.whenStable();
    expect(TestBed.inject(Router).url).toBe('/products?q=ham');
    expect(names()).toEqual(['Hammer']);

    component.clearFilters();
    await harness.fixture.whenStable();
    expect(TestBed.inject(Router).url).toBe('/products');
    expect(names().length).toBe(3);
  });

  it('sorts numbers by value and reverses on the second click', async () => {
    await open('/products');
    component.sortBy('stock');
    expect(names()).toEqual(['Hammer', 'Yogurt', 'Milk']);
    component.sortBy('stock');
    expect(names()).toEqual(['Milk', 'Yogurt', 'Hammer']);
  });

  it('keeps the chosen category in the filter after deleting its last product', async () => {
    await open('/products?category=Tools');
    component.productToDelete = component.pageProducts[0];
    component.confirmDelete();

    expect(names()).toEqual([]);
    expect(component.categories).toEqual(['Dairy', 'Tools']);
  });

  it('goes back a page after deleting the only product of the last one', async () => {
    stored = Array.from({ length: 11 }, (_, i) => product(i + 1, `P${String(i).padStart(2, '0')}`, 'Tools', 30));
    await open('/products');
    component.changePage(2);
    component.productToDelete = component.pageProducts[0];
    component.confirmDelete();

    expect(component.currentPage).toBe(1);
    expect(names().length).toBe(10);
  });
});
