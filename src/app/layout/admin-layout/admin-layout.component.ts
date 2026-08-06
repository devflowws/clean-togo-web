import { Component, HostListener, OnInit } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs/operators';

const CLE_NAV = 'cleantogo_nav_reduite';

/** En dessous de cette largeur, la navigation devient un tiroir. */
const SEUIL_TIROIR = 1024;

@Component({
  selector: 'app-admin-layout',
  templateUrl: './admin-layout.component.html',
  styleUrls: ['./admin-layout.component.scss'],
})
export class AdminLayoutComponent implements OnInit {
  /** Navigation reduite aux icones, sur grand ecran uniquement. */
  navReduite = false;

  /** Tiroir ouvert, sur petit ecran uniquement. */
  tiroirOuvert = false;

  /** Vrai tant que la fenetre est plus etroite que le seuil. */
  petitEcran = false;

  constructor(private readonly router: Router) {}

  ngOnInit(): void {
    this.navReduite = localStorage.getItem(CLE_NAV) === '1';
    this.mesurer();

    // Changer de page referme le tiroir : sans cela il masquerait
    // l'ecran vers lequel on vient de naviguer.
    this.router.events
      .pipe(filter(e => e instanceof NavigationEnd))
      .subscribe(() => (this.tiroirOuvert = false));
  }

  @HostListener('window:resize')
  mesurer() {
    const petit = window.innerWidth < SEUIL_TIROIR;
    if (petit !== this.petitEcran) {
      this.petitEcran = petit;
      // On repart d'un tiroir ferme a chaque bascule de format.
      this.tiroirOuvert = false;
    }
  }

  @HostListener('document:keydown.escape')
  fermerAuClavier() {
    this.tiroirOuvert = false;
  }

  /**
   * Le meme bouton sert aux deux usages : il ouvre le tiroir sur petit
   * ecran, et replie la colonne sur grand ecran.
   */
  basculerNavigation(): void {
    if (this.petitEcran) {
      this.tiroirOuvert = !this.tiroirOuvert;
      return;
    }

    this.navReduite = !this.navReduite;
    localStorage.setItem(CLE_NAV, this.navReduite ? '1' : '0');
  }

  fermerTiroir(): void {
    this.tiroirOuvert = false;
  }
}
