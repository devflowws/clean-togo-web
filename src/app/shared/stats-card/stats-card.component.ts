import { Component, Input } from '@angular/core';
import { IconName } from '../icon/icon.component';

export type TonStat = 'primary' | 'accent' | 'success' | 'warning' | 'danger';

@Component({
  selector: 'app-stats-card',
  templateUrl: './stats-card.component.html',
  styleUrls: ['./stats-card.component.scss'],
})
export class StatsCardComponent {
  @Input() title = '';
  @Input() value: string | number = '';
  @Input() note = '';
  @Input() icone: IconName = 'dashboard';
  @Input() ton: TonStat = 'primary';

  /** Variation en pourcentage : positive, negative, ou absente. */
  @Input() variation: number | null = null;

  @Input() chargement = false;

  get sensVariation(): 'hausse' | 'baisse' | 'stable' {
    if (this.variation === null || this.variation === 0) return 'stable';
    return this.variation > 0 ? 'hausse' : 'baisse';
  }

  get variationAffichee(): string {
    if (this.variation === null) return '';
    const signe = this.variation > 0 ? '+' : '';
    return `${signe}${this.variation} %`;
  }
}
