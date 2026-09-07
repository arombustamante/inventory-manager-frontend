import { Component } from "@angular/core";
import { AuthService } from "../../core/services/auth.service";
import { Router, RouterLink } from "@angular/router";
import { CommonModule, NgIf } from "@angular/common";
import { FormsModule } from "@angular/forms";

@Component({
  selector: "app-navbar",
  standalone: true,
  imports: [RouterLink, CommonModule, NgIf, FormsModule],
  templateUrl: "./navbar.component.html",
})
export class NavbarComponent {
  constructor(
    private authService: AuthService,
    private router: Router,
  ) {}

  logout() {
    this.authService.logout();
    this.router.navigate(["/login"]);
  }

  get isLogged(): boolean {
    return this.authService.isLogged();
  }
}
