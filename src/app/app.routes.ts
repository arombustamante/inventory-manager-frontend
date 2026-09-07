import { Routes } from '@angular/router';
import { LoginComponent } from './pages/login/login.component';
import { AuthGuard } from './core/guards/auth.guard';
import { InventoryAddComponent } from './pages/inventory-add/inventory-add.component';
import { InventoryEditComponent } from './pages/inventory-edit/inventory-edit.component';
import { InventoryListComponent } from './pages/inventory-list/inventory-list.component';
import { ProductsByCategoryComponent } from './pages/inventory-by-category/products-by-category/products-by-category.component';
import { StockReportComponent } from './pages/stock-report/stock-report.component';

export const routes: Routes = [
    { path: 'login', component: LoginComponent },
    { path: 'products', component: InventoryListComponent, canActivate: [AuthGuard] },
    { path: 'products/add', component: InventoryAddComponent, canActivate: [AuthGuard] },
    { path: 'products/edit/:id', component: InventoryEditComponent, canActivate: [AuthGuard] },
    { path: 'products/categories', component: ProductsByCategoryComponent, canActivate: [AuthGuard] },
    { path: 'products/report', component: StockReportComponent, canActivate: [AuthGuard] },
    { path: '**', redirectTo: 'products' }
];
