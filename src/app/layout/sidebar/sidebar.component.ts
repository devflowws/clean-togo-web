import { Component, Input } from '@angular/core';
import { IconName } from '../../shared/icon/icon.component';

interface LienNav {
  route: string;
  libelle: string;
  icone: IconName;
  exact?: boolean;
}

interface GroupeNav {
  titre: string;
  liens: LienNav[];
}

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss'],
})
export class SidebarComponent {
  /** Mode reduit : seules les icones restent visibles. */
  @Input() reduite = false;

  /**
   * Navigation regroupee par domaine metier plutot qu'en liste plate :
   * l'utilisateur retrouve un ecran par ce qu'il veut faire, pas par
   * l'ordre dans lequel les pages ont ete developpees.
   */
  readonly groupes: GroupeNav[] = [
    {
      titre: 'Pilotage',
      liens: [
        { route: '/admin',       libelle: 'Tableau de bord', icone: 'dashboard', exact: true },
        { route: '/admin/tours',  libelle: 'Tournees',        icone: 'tournees' },
        { route: '/admin/foyers', libelle: 'Foyers',          icone: 'localisation' },
      ],
    },
    {
      titre: 'Annuaire',
      liens: [
        { route: '/admin/clients', libelle: 'Clients',    icone: 'clients' },
        { route: '/admin/drivers', libelle: 'Chauffeurs', icone: 'chauffeurs' },
      ],
    },
    {
      titre: 'Suivi',
      liens: [
        { route: '/admin/payments',   libelle: 'Finances',     icone: 'finances' },
        { route: '/admin/complaints', libelle: 'Reclamations', icone: 'reclamations' },
        { route: '/admin/comments',   libelle: 'Commentaires', icone: 'commentaires' },
        { route: '/admin/rapports',   libelle: 'Rapports',     icone: 'dashboard' },
      ],
    },
  ];
}
