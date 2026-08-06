import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent {
  email    = '';
  password = '';
  error    = '';
  loading  = false;
  motDePasseVisible = false;

  constructor(private readonly auth: AuthService, private readonly router: Router) {}

  submit() {
    if (!this.email.trim() || !this.password) {
      this.error = 'Renseignez votre email et votre mot de passe.';
      return;
    }

    this.error   = '';
    this.loading = true;

    this.auth.login({ email: this.email.trim(), password: this.password }).subscribe({
      next: () => {
        // Pas de /auth/me dans le backend : le profil est charge via
        // /utilisateurs/findAll, ce qui fournit aussi l'identifiant.
        this.auth.loadProfile().subscribe({
          next: () => this.terminer(),
          error: () => this.terminer(),
        });
      },
      error: (e) => {
        this.loading = false;
        this.error = e?.status === 401 || e?.status === 403
          ? 'Identifiants incorrects.'
          : e?.error?.message || 'Service indisponible. Verifiez que le backend est demarre.';
      }
    });
  }

  /** L'espace de travail est monte sous /admin, la racine etant publique. */
  private terminer() {
    this.loading = false;
    this.router.navigateByUrl('/admin');
  }
}
