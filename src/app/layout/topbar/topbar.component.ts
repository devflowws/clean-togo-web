import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ThemeService, Theme } from '../../core/services/theme.service';

@Component({
  selector: 'app-topbar',
  templateUrl: './topbar.component.html',
  styleUrls: ['./topbar.component.scss'],
})
export class TopbarComponent {
  @Input() reduite = false;
  @Output() basculerNavigation = new EventEmitter<void>();

  menuOuvert = false;
  theme: Theme;

  constructor(
    public auth: AuthService,
    private readonly themes: ThemeService,
    private readonly router: Router
  ) {
    this.theme = this.themes.actuel();
    this.themes.changements().subscribe(t => (this.theme = t));
  }

  basculerTheme() {
    this.themes.basculer();
  }

  /** Initiales affichees dans la pastille, avec repli sur l'email. */
  get initiales(): string {
    const u = this.auth.currentUser();
    const source = (u?.fullName || u?.email || '').trim();
    if (!source) return 'AD';

    const mots = source.split(/[\s.@]+/).filter(Boolean);
    const lettres = mots.slice(0, 2).map(m => m[0]).join('');
    return (lettres || source.slice(0, 2)).toUpperCase();
  }

  logout() {
    this.menuOuvert = false;
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
