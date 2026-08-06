import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { ToursService } from '../../core/services/tours.service';
import { FoyersService } from '../../core/services/foyers.service';
import { ToastService } from '../../core/services/toast.service';
import { Tour, STATUT_VERS_LIBELLE } from '../../models/tour.model';
import { Foyer } from '../../models/foyer.model';

/**
 * Fiche de tournee imprimable.
 *
 * Le chauffeur recoit sa feuille de route dans l'application, mais un
 * telephone dechargé ou hors service ne doit pas bloquer la collecte :
 * cette fiche papier reprend l'integralite des informations, codes de
 * localisation compris.
 */
@Component({
  selector: 'app-fiche-tournee',
  templateUrl: './fiche-tournee.component.html',
  styleUrls: ['./fiche-tournee.component.scss'],
})
export class FicheTourneeComponent implements OnInit {
  chargement = true;
  introuvable = false;

  tournee: Tour | null = null;
  foyers: Foyer[] = [];

  /** Date d'edition, imprimee en pied de fiche. */
  readonly editeLe = new Date();

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly toursSvc: ToursService,
    private readonly foyersSvc: FoyersService,
    private readonly toasts: ToastService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.introuvable = true;
      this.chargement = false;
      return;
    }

    this.toursSvc.getById(id).subscribe({
      next: t => {
        this.tournee = t;
        this.chargerFoyers(t);
      },
      error: () => {
        this.introuvable = true;
        this.chargement = false;
      },
    });
  }

  /**
   * Les foyers sont charges secteur par secteur, puis regroupes : une
   * tournee peut couvrir plusieurs quartiers.
   */
  private chargerFoyers(tournee: Tour) {
    const secteurs = (tournee.secteurs ?? []).filter(s => s.id != null);

    if (!secteurs.length) {
      this.chargement = false;
      return;
    }

    forkJoin(
      secteurs.map(s =>
        this.foyersSvc.parSecteur(Number(s.id)).pipe(catchError(() => of([])))
      )
    ).subscribe({
      next: listes => {
        this.foyers = listes.flat();
        this.chargement = false;
      },
      error: () => {
        this.foyers = [];
        this.chargement = false;
      },
    });
  }

  get libelleStatut(): string {
    return this.tournee?.statut
      ? STATUT_VERS_LIBELLE[this.tournee.statut]
      : 'Planifiee';
  }

  get totalPersonnes(): number {
    return this.foyers.reduce((n, f) => n + (f.nombrePersonnes ?? 0), 0);
  }

  /** Foyers regroupes par quartier, pour l'ordre de passage. */
  get parSecteur(): { nom: string; foyers: Foyer[] }[] {
    const groupes = new Map<string, Foyer[]>();

    for (const f of this.foyers) {
      const nom = f.secteurNom ?? 'Non defini';
      const liste = groupes.get(nom) ?? [];
      liste.push(f);
      groupes.set(nom, liste);
    }

    return Array.from(groupes.entries()).map(([nom, foyers]) => ({ nom, foyers }));
  }

  imprimer() {
    window.print();
  }

  retour() {
    this.router.navigate(['/admin/tours']);
  }

  copierLien() {
    navigator.clipboard?.writeText(window.location.href).then(
      () => this.toasts.success('Lien de la fiche copie.'),
      () => this.toasts.warning('Copie impossible depuis ce navigateur.')
    );
  }
}
