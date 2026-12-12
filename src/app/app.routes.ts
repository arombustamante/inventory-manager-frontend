import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { InventoryAddComponent } from './pages/inventory-add/inventory-add.component';
import { ProductsByCategoryComponent } from './pages/inventory-by-category/products-by-category/products-by-category.component';
import { InventoryEditComponent } from './pages/inventory-edit/inventory-edit.component';
import { InventoryListComponent } from './pages/inventory-list/inventory-list.component';
import { LoginComponent } from './pages/login/login.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'products', component: InventoryListComponent, canActivate: [authGuard] },
  { path: 'products/add', component: InventoryAddComponent, canActivate: [authGuard] },
  { path: 'products/edit/:id', component: InventoryEditComponent, canActivate: [authGuard] },
  { path: 'products/categories', component: ProductsByCategoryComponent, canActivate: [authGuard] },
  {
    // Loaded on demand so Chart.js is not part of the initial bundle.
    path: 'products/report',
    loadComponent: () =>
      import('./pages/stock-report/stock-report.component').then((m) => m.StockReportComponent),
    canActivate: [authGuard],
  },
  { path: '**', redirectTo: 'products' },
];
