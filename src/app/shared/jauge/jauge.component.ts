import { Component, Input, OnChanges } from '@angular/core';

export type TonJauge = 'primaire' | 'accent' | 'succes' | 'alerte' | 'danger';

/**
 * Jauge circulaire lumineuse.
 *
 * Dessinee en SVG plutot qu'avec une librairie de graphiques : un simple
 * arc anime reste plus leger et se colore directement avec les jetons du
 * theme, halo compris.
 */
@Component({
  selector: 'app-jauge',
  templateUrl: './jauge.component.html',
  styleUrls: ['./jauge.component.scss'],
})
export class JaugeComponent implements OnChanges {
  /** Valeur affichee, de 0 a `max`. */
  @Input() valeur = 0;
  @Input() max = 100;

  @Input() libelle = '';
  @Input() legende = '';
  @Input() unite = '%';
  @Input() ton: TonJauge = 'primaire';
  @Input() taille = 152;

  /** Identifiant unique : deux degrades SVG ne peuvent pas partager le meme. */
  readonly uid = 'jauge-' + Math.random().toString(36).slice(2, 9);

  readonly epaisseur = 10;

  rayon = 0;
  circonference = 0;
  offset = 0;

  ngOnChanges(): void {
    this.rayon = (this.taille - this.epaisseur) / 2;
    this.circonference = 2 * Math.PI * this.rayon;

    const ratio = this.max > 0 ? Math.min(1, Math.max(0, this.valeur / this.max)) : 0;
    // L'arc se remplit en reduisant le tiret : la transition CSS anime
    // alors le trace lui-meme.
    this.offset = this.circonference * (1 - ratio);
  }

  get pourcentage(): number {
    return this.max > 0 ? Math.round((this.valeur / this.max) * 100) : 0;
  }

  get centre(): number {
    return this.taille / 2;
  }
}
