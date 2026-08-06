import { Component, OnInit } from '@angular/core';
import { ComplaintsService } from '../../core/services/complaints.service';
import { UsersService } from '../../core/services/users.service';
import { ToastService } from '../../core/services/toast.service';
import {
  Complaint,
  StatutReclamation,
  STATUT_RECLAMATION_LIBELLE,
} from '../../models/complaint.model';
import { User } from '../../models/user.model';

@Component({
  selector: 'app-complaints',
  templateUrl: './complaints.component.html',
  styleUrls: ['./complaints.component.scss']
})
export class ComplaintsComponent implements OnInit {
  loading = true;
  list: Complaint[] = [];
  clients: User[] = [];

  /** Filtre par statut, « toutes » par defaut. */
  filtre: StatutReclamation | 'TOUTES' = 'TOUTES';

  constructor(
    private readonly svc: ComplaintsService,
    private readonly users: UsersService,
    private readonly toasts: ToastService
  ) {}

  ngOnInit(): void {
    this.users.listClients().subscribe({
      next: c => (this.clients = c),
      error: () => (this.clients = []),
    });
    this.refresh();
  }

  refresh() {
    this.loading = true;
    this.svc.list().subscribe({
      next: l => {
        this.list = l ?? [];
        this.loading = false;
      },
      error: () => {
        // Message deja affiche par l'ErrorInterceptor.
        this.list = [];
        this.loading = false;
      },
    });
  }

  get filtrees(): Complaint[] {
    if (this.filtre === 'TOUTES') return this.list;
    return this.list.filter(c => (c.statut ?? 'OUVERTE') === this.filtre);
  }

  compte(statut: StatutReclamation): number {
    return this.list.filter(c => (c.statut ?? 'OUVERTE') === statut).length;
  }

  clientName(id: number | string | null | undefined): string {
    if (id == null) return 'Client inconnu';
    const c = this.clients.find(x => String(x.id) === String(id));
    if (!c) return String(id);
    return `${c.prenom ?? ''} ${c.nom ?? ''}`.trim() || c.username || String(id);
  }

  libelle(statut?: StatutReclamation): string {
    return STATUT_RECLAMATION_LIBELLE[statut ?? 'OUVERTE'];
  }

  badgeClass(statut?: StatutReclamation): string {
    switch (statut ?? 'OUVERTE') {
      case 'EN_COURS': return 'ct-badge--warning';
      case 'RESOLUE':  return 'ct-badge--success';
      default:         return 'ct-badge--danger';
    }
  }

  formatDate(valeur?: string): string {
    if (!valeur) return '—';
    const d = new Date(valeur);
    return isNaN(d.getTime()) ? valeur : d.toLocaleDateString('fr-FR');
  }

  /**
   * Le statut est desormais persiste : l'entite backend porte un champ
   * `statut`, que l'ancienne version ne possedait pas.
   */
  setStatus(c: Complaint, statut: StatutReclamation) {
    if (c.id == null) return;

    this.svc.updateStatus(c.id, statut).subscribe({
      next: () => {
        this.toasts.success(`Reclamation marquee « ${STATUT_RECLAMATION_LIBELLE[statut]} ».`);
        this.refresh();
      },
    });
  }
}
