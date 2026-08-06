import { Component, Input } from '@angular/core';
import { IconName } from '../icon/icon.component';

/**
 * Etat vide d'un tableau ou d'une liste.
 *
 * Remplace l'ancienne alerte grise : un etat vide doit expliquer ce qui
 * manque et orienter vers l'action suivante, pas seulement constater
 * l'absence de donnees.
 */
@Component({
  selector: 'app-table-empty',
  templateUrl: './table-empty.component.html',
  styleUrls: ['./table-empty.component.scss'],
})
export class TableEmptyComponent {
  @Input() message = 'Aucune donnee.';
  @Input() detail = '';
  @Input() icone: IconName = 'boite-vide';
}
