import { Component, OnInit } from '@angular/core';
import { ToursService } from '../../core/services/tours.service';
import { UsersService } from '../../core/services/users.service';
import { SecteursService } from '../../core/services/secteurs.service';
import { ToastService } from '../../core/services/toast.service';
import { ConfirmationService } from '../../core/services/confirmation.service';
import {
  Tour,
  TourPayload,
  TourStatusLabel,
  LIBELLE_VERS_STATUT,
} from '../../models/tour.model';
import { User } from '../../models/user.model';

type DayCol = { label: string; dateISO: string; items: Tour[] };

@Component({
  selector: 'app-tours',
  templateUrl: './tours.component.html',
  styleUrls: ['./tours.component.scss']
})
export class ToursComponent implements OnInit {
  loading = true;
  saving = false;

  tours: Tour[] = [];
  drivers: User[] = [];

  /** Alimenté par /secteurs/findAll — la liste était codée en dur. */
  quartiers: string[] = [];

  // Vue semaine, navigable
  week: DayCol[] = [];
  private lundiCourant: Date = this.mondayOf(new Date());

  // modal add/edit
  modalOpen = false;
  editing: Tour | null = null;

  form = {
    id: '' as string | number,
    dateISO: this.toISO(new Date()),
    quartier: '',
    chauffeurId: null as number | null,
    foyersCount: 20,
    status: 'Planifiée' as TourStatusLabel,
  };

  details: Tour | null = null;

  readonly statuts: TourStatusLabel[] = ['Planifiée', 'En cours', 'Terminée', 'Annulée'];

  constructor(
    private toursSvc: ToursService,
    private users: UsersService,
    private secteurs: SecteursService,
    private toasts: ToastService,
    private readonly confirmation: ConfirmationService
  ) {}

  ngOnInit(): void {
    this.users.listDrivers().subscribe(d => (this.drivers = d));
    this.secteurs.noms().subscribe(noms => (this.quartiers = noms));
    this.refresh();
  }

  refresh() {
    this.loading = true;
    this.toursSvc.list().subscribe({
      next: list => {
        this.tours = [...list].sort((a, b) =>
          (a.dateISO ?? '').localeCompare(b.dateISO ?? '')
        );
        this.week = this.buildWeek(this.lundiCourant, this.tours);
        this.loading = false;
      },
      error: () => {
        // Le message est déjà affiché par l'ErrorInterceptor.
        this.tours = [];
        this.week = this.buildWeek(this.lundiCourant, []);
        this.loading = false;
      },
    });
  }

  // ---- Navigation semaine ----
  semainePrecedente() { this.decalerSemaine(-7); }
  semaineSuivante()   { this.decalerSemaine(7); }

  semaineCourante() {
    this.lundiCourant = this.mondayOf(new Date());
    this.week = this.buildWeek(this.lundiCourant, this.tours);
  }

  private decalerSemaine(jours: number) {
    const d = new Date(this.lundiCourant);
    d.setDate(d.getDate() + jours);
    this.lundiCourant = d;
    this.week = this.buildWeek(this.lundiCourant, this.tours);
  }

  get libelleSemaine(): string {
    if (!this.week.length) return '';
    return `${this.formatCourt(this.week[0].dateISO)} — ${this.formatCourt(this.week[6].dateISO)}`;
  }

  private formatCourt(iso: string): string {
    const [, m, j] = iso.split('-');
    return `${j}/${m}`;
  }

  // ---- Helpers date ----
  /**
   * Formate en date locale. `toISOString()` convertit en UTC et décalait donc
   * les tournées d'un jour selon le fuseau.
   */
  private toISO(d: Date): string {
    const mois = String(d.getMonth() + 1).padStart(2, '0');
    const jour = String(d.getDate()).padStart(2, '0');
    return `${d.getFullYear()}-${mois}-${jour}`;
  }

  private mondayOf(ref: Date): Date {
    const jour = ref.getDay();              // 0 dimanche .. 6 samedi
    const ecart = (jour === 0 ? -6 : 1) - jour;
    const lundi = new Date(ref);
    lundi.setDate(ref.getDate() + ecart);
    lundi.setHours(0, 0, 0, 0);
    return lundi;
  }

  private buildWeek(lundi: Date, tours: Tour[]): DayCol[] {
    const labels = ['LUNDI', 'MARDI', 'MERCREDI', 'JEUDI', 'VENDREDI', 'SAMEDI', 'DIMANCHE'];
    const cols: DayCol[] = [];

    for (let i = 0; i < 7; i++) {
      const d = new Date(lundi);
      d.setDate(lundi.getDate() + i);
      const dateISO = this.toISO(d);
      cols.push({
        label: labels[i],
        dateISO,
        items: tours.filter(t => t.dateISO === dateISO),
      });
    }
    return cols;
  }

  // ---- Affichage ----
  driverName(t: Tour): string {
    if (t.chauffeurNom) return t.chauffeurNom;
    if (t.chauffeurId == null) return 'Non assigné';
    const d = this.drivers.find(x => String(x.id) === String(t.chauffeurId));
    return d?.fullName ?? 'Inconnu';
  }

  quartierOf(t: Tour): string {
    if (t.quartier && t.quartier.trim()) return t.quartier;
    if (t.secteurs?.length) return t.secteurs.map(s => s.nom_secteur).join(', ');
    return '—';
  }

  statusClass(s?: TourStatusLabel): string {
    switch (s) {
      case 'En cours': return 'ct-badge--warning';
      case 'Terminée': return 'ct-badge--success';
      case 'Annulée':  return 'ct-badge--danger';
      default:         return 'ct-badge--info';
    }
  }

  chipClass(t: Tour): string {
    switch (t.status) {
      case 'En cours': return 'chip-warn';
      case 'Terminée': return 'chip-ok';
      case 'Annulée':  return 'chip-danger';
      default:         return 'chip-soft';
    }
  }

  /** Met en evidence la colonne du jour dans la vue semaine. */
  estAujourdhui(dateISO: string): boolean {
    return dateISO === this.toISO(new Date());
  }

  /** Numero du jour, affiche sous le nom du jour. */
  numeroJour(dateISO: string): string {
    return dateISO.split('-')[2];
  }

  get totalSemaine(): number {
    return this.week.reduce((n, j) => n + j.items.length, 0);
  }

  // ---- Actions ----
  openCreate(dateISO?: string) {
    this.editing = null;
    this.form = {
      id: '',
      dateISO: dateISO ?? this.toISO(new Date()),
      quartier: this.quartiers[0] ?? '',
      chauffeurId: null,
      foyersCount: 20,
      status: 'Planifiée',
    };
    this.modalOpen = true;
  }

  openEdit(t: Tour) {
    this.editing = t;
    const quartier = this.quartierOf(t);
    this.form = {
      id: t.id ?? '',
      dateISO: t.dateISO ?? this.toISO(new Date()),
      quartier: quartier === '—' ? '' : quartier,
      chauffeurId: t.chauffeurId != null ? Number(t.chauffeurId) : null,
      foyersCount: t.foyersCount ?? 20,
      status: t.status ?? 'Planifiée',
    };
    this.modalOpen = true;
    this.details = null;
  }

  closeModal() { this.modalOpen = false; }

  save() {
    if (!this.form.quartier.trim()) {
      this.toasts.warning('Sélectionnez un quartier pour la tournée.');
      return;
    }

    // Le backend attend des noms de quartiers ; il les résout vers le
    // référentiel Secteur et crée les manquants.
    const payload: TourPayload = {
      date_passage: this.form.dateISO,
      chauffeurId: this.form.chauffeurId,
      secteurs: this.form.quartier.split(',').map(q => q.trim()).filter(Boolean),
      foyersCount: Number(this.form.foyersCount || 0),
      statut: LIBELLE_VERS_STATUT[this.form.status],
    };

    const enEdition = !!this.editing;
    this.saving = true;
    this.toursSvc.save(payload, enEdition ? this.form.id : null).subscribe({
      next: () => {
        this.saving = false;
        this.closeModal();
        this.toasts.success(enEdition ? 'Tournée modifiée.' : 'Tournée créée.');
        this.refresh();
        // Un quartier a pu être créé à la volée : on rafraîchit le référentiel.
        this.secteurs.noms().subscribe(noms => (this.quartiers = noms));
      },
      error: () => { this.saving = false; },
    });
  }

  /** Changement de statut direct depuis la carte, sans ouvrir la modale. */
  changerStatut(t: Tour, libelle: TourStatusLabel) {
    if (!t.id) return;
    this.toursSvc.changerStatut(t.id, LIBELLE_VERS_STATUT[libelle]).subscribe({
      next: () => {
        this.toasts.success(`Tournée marquée « ${libelle} ».`);
        this.refresh();
      },
    });
  }

  /** Affectation rapide d'un chauffeur depuis la carte. */
  affecter(t: Tour, chauffeurId: number | string | null) {
    if (!t.id) return;

    const id = chauffeurId == null || chauffeurId === '' ? null : Number(chauffeurId);
    // Evite un aller-retour reseau quand la valeur n'a pas change.
    if (String(id ?? '') === String(t.chauffeurId ?? '')) return;

    this.toursSvc.affecterChauffeur(t.id, id).subscribe({
      next: () => {
        this.toasts.success('Chauffeur affecté.');
        this.refresh();
      },
    });
  }

  remove(t: Tour) {
    if (!t.id) return;

    this.confirmation
      .supprimer(
        `${this.quartierOf(t)} — ${t.dateISO}`,
        'La tournee sera retiree du planning et du suivi des chauffeurs.'
      )
      .subscribe(valide => {
        if (!valide) return;

        this.toursSvc.delete(t.id!).subscribe({
          next: () => {
            this.toasts.success('Tournee supprimee.');
            this.details = null;
            this.refresh();
          },
        });
      });
  }

  openDetails(t: Tour) { this.details = t; }
  closeDetails()       { this.details = null; }
}
