import { Component } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { NgFor, NgIf } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';

/** Bootstrap's script is loaded globally from angular.json. */
declare const bootstrap: { Offcanvas: { getInstance(element: string): { hide(): void } | null } };

/** Layout of every screen that needs a login: side menu, page and confirmation message. */
@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [NgFor, NgIf, RouterLink, RouterOutlet],
  templateUrl: './shell.component.html',
})
export class ShellComponent {
  readonly links = [
    { path: '/dashboard', icon: 'bi-grid-1x2', label: 'Dashboard' },
    { path: '/products', icon: 'bi-box-seam', label: 'Products' },
    { path: '/products/categories', icon: 'bi-tags', label: 'Categories' },
    { path: '/products/report', icon: 'bi-bar-chart-line', label: 'Stock report' },
  ];
  readonly email = this.authService.getEmail();

  constructor(
    private authService: AuthService,
    private router: Router,
    readonly toast: ToastService,
  ) {}

  /** "Products" must not look active on Categories or Stock report, which share its path. */
  isActive(path: string): boolean {
    const url = this.router.url.split('?')[0];
    return url === path || (path === '/products' && /^\/products\/(add|edit)/.test(url));
  }

  /**
   * Closes the mobile menu. The links do not use data-bs-dismiss because it cancels the click,
   * and then Cmd/Ctrl + click does not open a new tab.
   */
  closeMenu(): void {
    bootstrap.Offcanvas.getInstance('#sidebar')?.hide();
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
