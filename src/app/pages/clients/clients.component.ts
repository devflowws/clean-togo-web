import { Component, OnInit } from '@angular/core';
import { UsersService } from '../../core/services/users.service';
import { ToastService } from '../../core/services/toast.service';
import { ConfirmationService } from '../../core/services/confirmation.service';
import { User } from '../../models/user.model';
import { initialesDe } from '../../shared/initiales';

@Component({
  selector: 'app-clients',
  templateUrl: './clients.component.html',
  styleUrls: ['./clients.component.scss']
})
export class ClientsComponent implements OnInit {
  readonly initiales = initialesDe;

  loading = true;
  saving = false;
  q = '';
  clients: User[] = [];
  filtered: User[] = [];

  // modal edit
  editing: User | null = null;
  modalOpen = false;
  editForm = {
    id: '' as string | number,
    nom: '',
    prenom: '',
    email: '',
    phone: '',
    username: '',
    role: 'CLIENT' as User['role'],
    statut: true as boolean,
    quartier: ''
  };

  constructor(
    private readonly users: UsersService,
    private readonly toasts: ToastService,
    private readonly confirmation: ConfirmationService
  ) {}

  ngOnInit(): void {
    this.refresh();
  }

  refresh() {
    this.loading = true;
    this.users.listClients().subscribe({
      next: list => {
        this.clients = list;
        this.apply();
        this.loading = false;
      },
      error: () => {
        // Message déjà affiché par l'ErrorInterceptor.
        this.clients = [];
        this.apply();
        this.loading = false;
      },
    });
  }

  apply() {
    const s = this.q.trim().toLowerCase();
    if (!s) {
      this.filtered = this.clients;
      return;
    }

    // Le quartier est inclus : le placeholder le promettait sans que la
    // recherche le prenne en compte.
    const champs = (c: User) => [
      c.nom, c.prenom, c.email, c.phone, c.quartier, c.username,
    ];

    this.filtered = this.clients.filter(c =>
      champs(c).some(v => v?.toLowerCase().includes(s))
    );
  }

  openEdit(c: User) {
    this.editing = c;
    this.modalOpen = true;

    this.editForm = {
      id: c.id ?? '',
      nom: c.nom ?? '',
      prenom: c.prenom ?? '',
      email: c.email ?? '',
      phone: c.phone ?? '',
      username: c.username ?? '',
      role: c.role,
      statut: c.statut,
      quartier: c.quartier ?? ''
    };
  }

  closeEdit() {
    this.editing = null;
    this.modalOpen = false;
  }

  openAdd() {
    this.editing = null;
    this.editForm = {
      id: '', nom: '', prenom: '', email: '', phone: '', username: '',
      role: 'CLIENT', statut: true, quartier: ''
    };
    this.modalOpen = true;
  }

  /**
   * Enregistre réellement via PUT /clients/update/{id}.
   * L'ancienne version appelait UsersService.saveClient() qui levait
   * « Method not implemented. » : la modale ne sauvegardait jamais rien.
   */
  saveEdit() {

    const creation = !this.editing;
    const updated: User = {
      id: creation ? undefined : this.editForm.id,
      role: this.editForm.role,
      nom: this.editForm.nom.trim(),
      prenom: this.editForm.prenom.trim(),
      email: this.editForm.email.trim(),
      phone: this.editForm.phone.trim(),
      username: this.editForm.username.trim(),
      statut: this.editForm.statut,
      quartier: this.editForm.quartier.trim()
    };

    this.saving = true;
    this.users.saveClient(updated).subscribe({
      next: (response: User & { motDePasseInitial?: string }) => {
        this.saving = false;
        if (creation && response.motDePasseInitial) {
          window.alert(`Compte client créé. Mot de passe temporaire : ${response.motDePasseInitial}\n\nTransmettez-le de façon sécurisée au client.`);
        }
        this.toasts.success(creation ? 'Client créé.' : 'Client enregistré.');
        this.closeEdit();
        this.refresh();
      },
      error: () => { this.saving = false; },
    });
  }

  remove(c: User) {
    if (c.id == null) return;

    this.confirmation
      .supprimer(
        `${c.prenom} ${c.nom}`.trim(),
        'Les foyers et paiements rattaches a ce client resteront en base.'
      )
      .subscribe(valide => {
        if (!valide) return;

        this.users.deleteClient(c.id!).subscribe({
          next: () => {
            this.toasts.success('Client supprime.');
            this.clients = this.clients.filter(x => x.id !== c.id);
            this.apply();
          },
        });
      });
  }
}
