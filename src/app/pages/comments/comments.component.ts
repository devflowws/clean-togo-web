import { Component, OnInit } from '@angular/core';
import { CommentsService } from '../../core/services/comments.service';
import { UsersService } from '../../core/services/users.service';
import { Complaint } from '../../models/complaint.model';
import { User } from '../../models/user.model';

/**
 * Avis et commentaires des clients.
 *
 * Le backend ne possede pas de table dediee : les avis sont des entrees
 * de Commentaire_Reclamation portant une note de satisfaction. Une entree
 * sans note est une reclamation, traitee sur l'ecran dedie.
 */
@Component({
  selector: 'app-comments',
  templateUrl: './comments.component.html',
  styleUrls: ['./comments.component.scss']
})
export class CommentsComponent implements OnInit {
  loading = true;
  list: Complaint[] = [];
  clients: User[] = [];

  /** Positions 1 a 5, pour dessiner la notation en SVG. */
  readonly positions = [1, 2, 3, 4, 5];

  constructor(
    private readonly svc: CommentsService,
    private readonly users: UsersService
  ) {}

  ngOnInit(): void {
    this.users.listClients().subscribe({
      next: c => (this.clients = c),
      error: () => (this.clients = []),
    });

    this.svc.list().subscribe({
      next: l => {
        // Seules les entrees notees sont des avis.
        this.list = (l ?? []).filter((c: Complaint) => c.note != null);
        this.loading = false;
      },
      error: () => {
        this.list = [];
        this.loading = false;
      },
    });
  }

  clientName(id: number | string | null | undefined): string {
    if (id == null) return 'Client inconnu';
    const c = this.clients.find(x => String(x.id) === String(id));
    if (!c) return String(id);
    return `${c.prenom ?? ''} ${c.nom ?? ''}`.trim() || c.username || String(id);
  }

  estRempli(note: number | null | undefined, position: number): boolean {
    return position <= (note ?? 0);
  }

  /** Moyenne des notes, sur une decimale. */
  get moyenne(): string {
    if (!this.list.length) return '—';
    const total = this.list.reduce((s, c) => s + (c.note ?? 0), 0);
    return (total / this.list.length).toFixed(1);
  }

  formatDate(valeur?: string): string {
    if (!valeur) return '—';
    const d = new Date(valeur);
    return isNaN(d.getTime()) ? valeur : d.toLocaleDateString('fr-FR');
  }
}
