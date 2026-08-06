import { Component, Input } from '@angular/core';

/**
 * Jeu d'icones de l'application.
 *
 * Les traces sont embarques ici plutot que charges depuis une librairie
 * externe : aucune dependance reseau, poids negligeable, et surtout un
 * rendu strictement identique sur tous les postes — contrairement aux
 * caracteres pictographiques dont l'apparence depend de la police et du
 * systeme d'exploitation.
 *
 * Grille de 24x24, traces au contour, pour rester lisibles a 16 px.
 */
export type IconName =
  | 'dashboard'
  | 'clients'
  | 'chauffeurs'
  | 'tournees'
  | 'finances'
  | 'reclamations'
  | 'commentaires'
  | 'profil'
  | 'deconnexion'
  | 'recherche'
  | 'cloche'
  | 'clair'
  | 'sombre'
  | 'menu'
  | 'chevron-gauche'
  | 'chevron-droite'
  | 'chevron-haut'
  | 'plus'
  | 'modifier'
  | 'supprimer'
  | 'fermer'
  | 'coche'
  | 'boite-vide'
  | 'localisation'
  | 'oeil'
  | 'oeil-barre';

const TRACES: Record<IconName, string> = {
  dashboard:      'M3 3h7v7H3zM14 3h7v4h-7zM14 11h7v10h-7zM3 14h7v7H3z',
  clients:        'M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.5V20M10 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM20 20v-1.5a3.5 3.5 0 0 0-2.6-3.4M15.5 4.2a3.5 3.5 0 0 1 0 6.6',
  chauffeurs:     'M3 16V7a1 1 0 0 1 1-1h9v10M13 10h4.2a1 1 0 0 1 .8.4l2.6 3.3a1 1 0 0 1 .2.6V16M3 16h1.5M13 16h-2M20 16h1M7.5 18.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17.5 18.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  tournees:       'M4 5.5h16a1 1 0 0 1 1 1V19a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6.5a1 1 0 0 1 1-1zM3 10h18M8 3.5v4M16 3.5v4M7.5 14h3M7.5 17h6',
  finances:       'M3 8.5a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1V18a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1zM3 11.5h18M17 15.5h1.5M6.5 7.5l1.8-3a1 1 0 0 1 1.3-.4l6 3',
  reclamations:   'M12 3.5l9 15.5H3zM12 10v4M12 16.5v.01',
  commentaires:   'M20.5 12.5a7.5 7.5 0 0 1-10.9 6.7L4 20.5l1.4-5.4A7.5 7.5 0 1 1 20.5 12.5zM9 11.5h.01M12.5 11.5h.01M16 11.5h.01',
  profil:         'M19 20v-1.8a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4V20M12 10.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z',
  deconnexion:    'M15 17l5-5-5-5M20 12H9M12 20H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h6',
  recherche:      'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4',
  cloche:         'M18 8.5a6 6 0 1 0-12 0c0 5-2 6.5-2 6.5h16s-2-1.5-2-6.5zM13.7 19a2 2 0 0 1-3.4 0',
  clair:          'M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 2.5v2M12 19.5v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M2.5 12h2M19.5 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4',
  sombre:         'M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z',
  menu:           'M4 7h16M4 12h16M4 17h16',
  'chevron-gauche':  'M14.5 6l-5 6 5 6',
  'chevron-droite':  'M9.5 6l5 6-5 6',
  'chevron-haut':    'M6 14.5l6-5 6 5',
  plus:           'M12 5v14M5 12h14',
  modifier:       'M16.5 4.5a2.1 2.1 0 0 1 3 3L8 19l-4 1 1-4zM14.5 6.5l3 3',
  supprimer:      'M4 7h16M9.5 7V5.5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1V7M6 7l.8 12a1 1 0 0 0 1 .9h8.4a1 1 0 0 0 1-.9L18 7M10 11v5M14 11v5',
  fermer:         'M6 6l12 12M18 6L6 18',
  coche:          'M5 12.5l4.5 4.5L19 7.5',
  'boite-vide':   'M3 12.5h5l1.5 3h5l1.5-3h5M4.8 6.2h14.4a1 1 0 0 1 .95.7l1.85 5.6V18a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-5.5l1.85-5.6a1 1 0 0 1 .95-.7z',
  localisation:   'M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  oeil:           'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  'oeil-barre':   'M9.9 5.7A9.6 9.6 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a17 17 0 0 1-2.9 3.7M6.4 7.6A16.7 16.7 0 0 0 2.5 12S6 18.5 12 18.5c1.5 0 2.8-.4 4-1M10 10a2.8 2.8 0 0 0 4 4M4 4l16 16',
};

@Component({
  selector: 'app-icon',
  template: `
    <svg [attr.width]="size" [attr.height]="size" viewBox="0 0 24 24"
         fill="none" stroke="currentColor" [attr.stroke-width]="epaisseur"
         stroke-linecap="round" stroke-linejoin="round"
         aria-hidden="true" focusable="false" class="ct-icon">
      <path [attr.d]="trace"></path>
    </svg>
  `,
  styles: [`
    :host { display: inline-flex; align-items: center; justify-content: center; }
    .ct-icon { display: block; flex: 0 0 auto; }
  `],
})
export class IconComponent {
  @Input({ required: true }) name!: IconName;
  @Input() size = 18;
  @Input() epaisseur = 1.7;

  get trace(): string {
    return TRACES[this.name] ?? '';
  }
}
