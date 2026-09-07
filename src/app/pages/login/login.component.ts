import { Component } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { AuthService } from "../../core/services/auth.service";
import { Router } from "@angular/router";

@Component({
  selector: "app-login",
  standalone: true,
  imports: [FormsModule],
  templateUrl: "./login.component.html",
})
export class LoginComponent {
  email = "";
  password = "";

  constructor(
    private authService: AuthService,
    private router: Router,
  ) {}

  login() {
    this.authService.login(this.email, this.password).subscribe({
      next: (res) => {
        // console.log(res); // VER QUÉ CAMPO TIENE EL TOKEN
        this.authService.saveToken(res.token);
        this.router.navigate(["/products"]);
      },
      error: () => {
        alert("Credenciales Incorrectas!!!");
      },
    });
  }
}
