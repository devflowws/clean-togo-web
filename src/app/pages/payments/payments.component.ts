import { Component, OnInit } from '@angular/core';
import { PaymentsService } from '../../core/services/payments.service';
import { UsersService } from '../../core/services/users.service';
import { Payment } from '../../models/payment.model';
import { User } from '../../models/user.model';

@Component({
  selector: 'app-payments',
  templateUrl: './payments.component.html',
  styleUrls: ['./payments.component.scss']
})
export class PaymentsComponent implements OnInit {
  loading  = true;
  payments: Payment[] = [];
  clients:  User[]   = [];

  constructor(
    private readonly pay: PaymentsService,
    private readonly users: UsersService
  ) {}

  ngOnInit(): void {
    this.users.listClients().subscribe({
      next: c => (this.clients = c),
      error: () => (this.clients = []),
    });

    this.pay.list().subscribe({
      next: list => {
        this.payments = list ?? [];
        this.loading = false;
      },
      error: () => {
        // Message deja affiche par l'ErrorInterceptor.
        this.payments = [];
        this.loading = false;
      },
    });
  }

  clientName(id: string | number | undefined): string {
    if (!id) return 'Client inconnu';
    const c = this.clients.find(x => String(x.id) === String(id));
    if (!c) return String(id);
    return `${c.prenom ?? ''} ${c.nom ?? ''}`.trim() || c.username || String(id);
  }

  /** Champ backend : "montant". */
  totalPaid(): number {
    return this.payments.reduce((s, p) => s + (p.montant ?? 0), 0);
  }

  /** Le backend renvoie une date ISO ; on l'affiche au format francais. */
  formatDate(valeur?: string): string {
    if (!valeur) return '—';
    const d = new Date(valeur);
    return isNaN(d.getTime()) ? valeur : d.toLocaleDateString('fr-FR');
  }
}
