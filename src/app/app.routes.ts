import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { ShellComponent } from './layout/shell/shell.component';
import { CategoriesComponent } from './pages/categories/categories.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { InventoryAddComponent } from './pages/inventory-add/inventory-add.component';
import { InventoryEditComponent } from './pages/inventory-edit/inventory-edit.component';
import { InventoryListComponent } from './pages/inventory-list/inventory-list.component';
import { LoginComponent } from './pages/login/login.component';

export const routes: Routes = [
  { path: 'login', title: 'Sign in | Inventory Manager', component: LoginComponent },
  {
    path: '',
    component: ShellComponent,
    canActivate: [authGuard],
    canActivateChild: [authGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      { path: 'dashboard', title: 'Dashboard | Inventory Manager', component: DashboardComponent },
      { path: 'products', title: 'Products | Inventory Manager', component: InventoryListComponent },
      { path: 'products/add', title: 'New product | Inventory Manager', component: InventoryAddComponent },
      { path: 'products/edit/:id', title: 'Edit product | Inventory Manager', component: InventoryEditComponent },
      { path: 'products/categories', title: 'Categories | Inventory Manager', component: CategoriesComponent },
      {
        // Loaded on demand so Chart.js is not part of the initial bundle.
        path: 'products/report',
        title: 'Stock report | Inventory Manager',
        loadComponent: () =>
          import('./pages/stock-report/stock-report.component').then((m) => m.StockReportComponent),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
