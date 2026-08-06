import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export type Theme = 'light' | 'dark';

const CLE = 'cleantogo_theme';

/**
 * Gestion du theme clair / sombre.
 *
 * Le choix explicite de l'utilisateur est memorise et pose en attribut
 * data-theme sur <html>. En son absence, la preference du systeme
 * s'applique via la media query definie dans _tokens.scss.
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly sujet = new BehaviorSubject<Theme>(this.themeInitial());

  constructor() {
    this.appliquer(this.sujet.value);
  }

  changements(): Observable<Theme> {
    return this.sujet.asObservable();
  }

  actuel(): Theme {
    return this.sujet.value;
  }

  basculer(): void {
    this.definir(this.sujet.value === 'dark' ? 'light' : 'dark');
  }

  definir(theme: Theme): void {
    localStorage.setItem(CLE, theme);
    this.appliquer(theme);
    this.sujet.next(theme);
  }

  private appliquer(theme: Theme): void {
    document.documentElement.setAttribute('data-theme', theme);
  }

  private themeInitial(): Theme {
    const memorise = localStorage.getItem(CLE);
    if (memorise === 'dark' || memorise === 'light') {
      return memorise;
    }
    const sombreSysteme = window.matchMedia?.('(prefers-color-scheme: dark)').matches;
    return sombreSysteme ? 'dark' : 'light';
  }
}
