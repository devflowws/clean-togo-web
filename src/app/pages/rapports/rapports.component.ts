import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import Chart from 'chart.js/auto';

import { ToursService } from '../../core/services/tours.service';
import { PaymentsService } from '../../core/services/payments.service';
import { UsersService } from '../../core/services/users.service';
import { ComplaintsService } from '../../core/services/complaints.service';
import { FoyersService } from '../../core/services/foyers.service';
import { Tour } from '../../models/tour.model';
import { Payment } from '../../models/payment.model';
import { Complaint } from '../../models/complaint.model';
import { User } from '../../models/user.model';
import { Foyer } from '../../models/foyer.model';
import { PassageValidation } from '../../models/passage-validation.model';
import { PassagesService } from '../../core/services/passages.service';

type Periode = 'mois' | 'trimestre' | 'semestre' | 'annee';

/**
 * Rapport d'activite sur une periode, consultable et imprimable.
 *
 * Les indicateurs sont recalcules a partir des donnees brutes : le
 * backend n'expose pas encore d'endpoint d'agregation, et un rapport doit
 * pouvoir etre justifie ligne a ligne.
 */
@Component({
  selector: 'app-rapports',
  templateUrl: './rapports.component.html',
  styleUrls: ['./rapports.component.scss'],
})
export class RapportsComponent implements OnInit {
  chargement = true;

  periode: Periode = 'mois';
  /** Date de reference : la periode se termine a cette date. */
  reference = new Date();

  readonly editeLe = new Date();

  private tours: Tour[] = [];
  private paiements: Payment[] = [];
  private reclamations: Complaint[] = [];
  clients: User[] = [];
  chauffeurs: User[] = [];
  foyers: Foyer[] = [];
  passages: PassageValidation[] = [];

  private graphique?: Chart;

  private canvas?: ElementRef<HTMLCanvasElement>;

  @ViewChild('graphePeriode')
  set canvasPeriode(element: ElementRef<HTMLCanvasElement> | undefined) {
    this.canvas = element;
    if (element) this.tracer();
  }

  readonly periodes: { cle: Periode; libelle: string }[] = [
    { cle: 'mois', libelle: 'Mensuel' },
    { cle: 'trimestre', libelle: 'Trimestriel' },
    { cle: 'semestre', libelle: 'Semestriel' },
    { cle: 'annee', libelle: 'Annuel' },
  ];

  constructor(
    private readonly toursSvc: ToursService,
    private readonly paymentsSvc: PaymentsService,
    private readonly complaintsSvc: ComplaintsService,
    private readonly usersSvc: UsersService,
    private readonly foyersSvc: FoyersService,
    private readonly passagesSvc: PassagesService
  ) {}

  ngOnInit(): void {
    forkJoin({
      tours: this.toursSvc.list().pipe(catchError(() => of([] as Tour[]))),
      paiements: this.paymentsSvc.list().pipe(catchError(() => of([] as Payment[]))),
      reclamations: this.complaintsSvc.list().pipe(catchError(() => of([] as Complaint[]))),
      clients: this.usersSvc.listClients().pipe(catchError(() => of([] as User[]))),
      chauffeurs: this.usersSvc.listDrivers().pipe(catchError(() => of([] as User[]))),
      foyers: this.foyersSvc.list().pipe(catchError(() => of([] as Foyer[]))),
      passages: this.passagesSvc.list().pipe(catchError(() => of([] as PassageValidation[]))),
    }).subscribe(d => {
      this.tours = d.tours;
      this.paiements = d.paiements;
      this.reclamations = d.reclamations;
      this.clients = d.clients;
      this.chauffeurs = d.chauffeurs;
      this.foyers = d.foyers;
      this.passages = d.passages;
      this.chargement = false;
      this.recalculer();
      this.tracer();
    });
  }

  libellePassage(statut: PassageValidation['statut']): string {
    return {
      EN_ATTENTE: 'En attente chauffeur',
      VALIDE_PAR_CHAUFFEUR: 'À confirmer par le client',
      CONFIRME_PAR_CLIENT: 'Confirmée par le client',
      REFUSE_PAR_CLIENT: 'Refusée par le client',
    }[statut];
  }

  // ── Valeurs derivees ───────────────────────────────────────────────
  //
  // Elles sont calculees une fois par changement de periode et stockees
  // dans des champs. Exposees en accesseurs, elles renvoyaient un nouveau
  // tableau a chaque cycle de detection de changement : Angular voyait une
  // reference differente, relançait un cycle, et la page bouclait sans fin.

  debut = new Date();
  fin = new Date();

  tourneesPeriode: Tour[] = [];
  paiementsPeriode: Payment[] = [];
  reclamationsPeriode: Complaint[] = [];

  tourneesTerminees = 0;
  tauxRealisation = 0;
  recettes = 0;
  reclamationsResolues = 0;
  tauxResolution = 0;
  personnesCouvertes = 0;
  recetteMoyenne = 0;

  parQuartier: { nom: string; total: number; part: number }[] = [];

  get libellePeriode(): string {
    return this.periodes.find(p => p.cle === this.periode)?.libelle ?? '';
  }

  changerPeriode(p: Periode) {
    this.periode = p;
    this.recalculer();
    this.tracer();
  }

  private calculerBornes() {
    const debut = new Date(this.reference);
    debut.setHours(0, 0, 0, 0);

    switch (this.periode) {
      case 'mois':      debut.setMonth(debut.getMonth() - 1); break;
      case 'trimestre': debut.setMonth(debut.getMonth() - 3); break;
      case 'semestre':  debut.setMonth(debut.getMonth() - 6); break;
      case 'annee':     debut.setFullYear(debut.getFullYear() - 1); break;
    }

    const fin = new Date(this.reference);
    fin.setHours(23, 59, 59, 999);

    this.debut = debut;
    this.fin = fin;
  }

  private dansPeriode(iso?: string | null): boolean {
    if (!iso) return false;
    const d = new Date(iso);
    if (isNaN(d.getTime())) return false;
    return d >= this.debut && d <= this.fin;
  }

  /** Recalcule l'ensemble des indicateurs de la periode courante. */
  private recalculer() {
    this.calculerBornes();

    this.tourneesPeriode = this.tours.filter(t => this.dansPeriode(t.dateISO));
    this.paiementsPeriode = this.paiements.filter(p => this.dansPeriode(p.dateVersement));
    this.reclamationsPeriode = this.reclamations.filter(r => this.dansPeriode(r.dateCreation));

    this.tourneesTerminees =
      this.tourneesPeriode.filter(t => t.statut === 'TERMINEE').length;
    this.tauxRealisation = this.tourneesPeriode.length
      ? Math.round((this.tourneesTerminees / this.tourneesPeriode.length) * 100)
      : 0;

    this.recettes = this.paiementsPeriode.reduce((s, p) => s + (p.montant ?? 0), 0);

    this.reclamationsResolues =
      this.reclamationsPeriode.filter(r => r.statut === 'RESOLUE').length;
    this.tauxResolution = this.reclamationsPeriode.length
      ? Math.round((this.reclamationsResolues / this.reclamationsPeriode.length) * 100)
      : 0;

    this.personnesCouvertes =
      this.foyers.reduce((n, f) => n + (f.nombrePersonnes ?? 0), 0);
    this.recetteMoyenne = this.foyers.length
      ? Math.round(this.recettes / this.foyers.length)
      : 0;

    this.parQuartier = this.calculerRepartition();
  }

  /** Repartition des tournees par quartier sur la periode. */
  private calculerRepartition(): { nom: string; total: number; part: number }[] {
    const compte = new Map<string, number>();

    for (const t of this.tourneesPeriode) {
      const quartiers = t.secteurs?.length
        ? t.secteurs.map(s => s.nom_secteur)
        : [t.quartier ?? 'Non defini'];

      for (const q of quartiers) {
        compte.set(q, (compte.get(q) ?? 0) + 1);
      }
    }

    const total = Array.from(compte.values()).reduce((a, b) => a + b, 0) || 1;

    return Array.from(compte.entries())
      .map(([nom, n]) => ({ nom, total: n, part: Math.round((n / total) * 100) }))
      .sort((a, b) => b.total - a.total);
  }

  // ── Graphique ──────────────────────────────────────────────────────

  private tracer() {
    if (!this.canvas?.nativeElement || this.chargement) return;

    const mois = this.moisDeLaPeriode();
    if (this.graphique) this.graphique.destroy();

    const style = (n: string) =>
      getComputedStyle(document.documentElement).getPropertyValue(n).trim();

    this.graphique = new Chart(this.canvas.nativeElement, {
      type: 'bar',
      data: {
        labels: mois.map(m => m.libelle),
        datasets: [
          {
            label: 'Tournees',
            data: mois.map(m => m.tournees),
            backgroundColor: style('--ct-primary-500') || '#2b8355',
            borderRadius: 5,
            maxBarThickness: 30,
          },
          {
            label: 'Recettes (milliers FCFA)',
            data: mois.map(m => Math.round(m.recettes / 1000)),
            backgroundColor: style('--ct-accent-500') || '#37a8e0',
            borderRadius: 5,
            maxBarThickness: 30,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        // Le rendu doit etre stable au moment de l'impression.
        animation: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: style('--ct-text-muted') || '#6e7b77',
              usePointStyle: true,
              pointStyle: 'circle',
              boxWidth: 9,
              padding: 16,
              font: { size: 11 },
            },
          },
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: style('--ct-text-muted') || '#6e7b77', font: { size: 11 } },
          },
          y: {
            beginAtZero: true,
            grid: { color: style('--ct-border') || '#e2e7e5' },
            ticks: { color: style('--ct-text-muted') || '#6e7b77', font: { size: 11 }, precision: 0 },
          },
        },
      },
    });
  }

  /** Decoupe la periode en mois, pour l'histogramme. */
  private moisDeLaPeriode(): { libelle: string; tournees: number; recettes: number }[] {
    const noms = ['Jan', 'Fev', 'Mar', 'Avr', 'Mai', 'Juin',
                  'Juil', 'Aout', 'Sep', 'Oct', 'Nov', 'Dec'];
    const seaux: { libelle: string; cle: string; tournees: number; recettes: number }[] = [];

    const curseur = new Date(this.debut);
    curseur.setDate(1);

    while (curseur <= this.fin) {
      seaux.push({
        libelle: `${noms[curseur.getMonth()]} ${String(curseur.getFullYear()).slice(2)}`,
        cle: `${curseur.getFullYear()}-${String(curseur.getMonth() + 1).padStart(2, '0')}`,
        tournees: 0,
        recettes: 0,
      });
      curseur.setMonth(curseur.getMonth() + 1);
    }

    const index = new Map(seaux.map(s => [s.cle, s]));

    for (const t of this.tourneesPeriode) {
      const seau = index.get((t.dateISO ?? '').slice(0, 7));
      if (seau) seau.tournees++;
    }

    for (const p of this.paiementsPeriode) {
      const seau = index.get((p.dateVersement ?? '').slice(0, 7));
      if (seau) seau.recettes += p.montant ?? 0;
    }

    return seaux;
  }

  imprimer() {
    window.print();
  }
}
