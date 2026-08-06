import { Component, OnInit } from '@angular/core';
import { UsersService } from '../../core/services/users.service';
import { SecteursService } from '../../core/services/secteurs.service';
import { ToastService } from '../../core/services/toast.service';
import { ConfirmationService } from '../../core/services/confirmation.service';
import { User } from '../../models/user.model';
import { initialesDe } from '../../shared/initiales';

@Component({
  selector: 'app-drivers',
  templateUrl: './drivers.component.html',
  styleUrls: ['./drivers.component.scss']
})
export class DriversComponent implements OnInit {
  readonly initiales = initialesDe;

  loading = true;
  saving = false;

  drivers: User[] = [];
  quartiers: string[] = [];

  // modal (add/edit)
  editing: User | null = null;     // null => ajout, sinon => modification
  modalOpen = false;

  form = {
    id: '' as string | number,
    nom: '',
    prenom: '',
    email: '',
    phone: '',
    username: '',
    quartier: '',
    permis: '',
    password: '',
    statut: true as boolean,
  };

  constructor(
    private readonly users: UsersService,
    private readonly secteurs: SecteursService,
    private readonly toasts: ToastService,
    private readonly confirmation: ConfirmationService
  ) {}

  ngOnInit(): void {
    this.secteurs.noms().subscribe(noms => (this.quartiers = noms));
    this.refresh();
  }

  refresh() {
    this.loading = true;
    this.users.listDrivers().subscribe({
      next: list => {
        this.drivers = list;
        this.loading = false;
      },
      error: () => {
        // Message déjà affiché par l'ErrorInterceptor.
        this.drivers = [];
        this.loading = false;
      },
    });
  }

  openAdd() {
    this.editing = null;
    this.form = {
      id: '',
      nom: '',
      prenom: '',
      email: '',
      phone: '',
      username: '',
      quartier: '',
      permis: '',
      password: '',
      statut: true,
    };
    this.modalOpen = true;
  }

  openEdit(d: User) {
    this.editing = d;
    this.form = {
      id: d.id ?? '',
      nom: d.nom || '',
      prenom: d.prenom || '',
      email: d.email || '',
      phone: d.phone || '',
      username: d.username || '',
      quartier: d.quartier || '',
      permis: d.permis || '',
      password: '',           // laissé vide : inchangé si non renseigné
      statut: d.statut,
    };
    this.modalOpen = true;
  }

  close() { this.modalOpen = false; }

  /**
   * Création via POST /api/auth/register, modification via
   * PUT /chauffeurs/update/{id}. L'ancienne version appelait un
   * `saveDriver()` qui levait « Method not implemented. ».
   */
  save() {
    if (!this.form.nom.trim() || !this.form.prenom.trim()
        || !this.form.email.trim() || !this.form.phone.trim()) {
      this.toasts.warning('Nom, prénom, email et téléphone sont obligatoires.');
      return;
    }

    const creation = !this.editing;
    if (creation && this.form.password.trim().length < 6) {
      this.toasts.warning("Définissez un mot de passe d'au moins 6 caractères pour le nouveau compte.");
      return;
    }

    const driver: User = {
      id: creation ? undefined : this.form.id,
      role: 'CHAUFFEUR',
      nom: this.form.nom.trim(),
      prenom: this.form.prenom.trim(),
      email: this.form.email.trim(),
      phone: this.form.phone.trim(),
      username: this.form.username.trim(),
      quartier: this.form.quartier.trim(),
      permis: this.form.permis.trim(),
      statut: this.form.statut,
    };

    // Le mot de passe n'est transmis que s'il a été saisi.
    if (this.form.password.trim()) {
      driver.password = this.form.password.trim();
    }

    this.saving = true;
    this.users.saveDriver(driver).subscribe({
      next: () => {
        this.saving = false;
        this.toasts.success(creation ? 'Chauffeur créé.' : 'Chauffeur modifié.');
        this.close();
        this.refresh();
      },
      error: () => { this.saving = false; },
    });
  }

  remove(d: User) {
    if (d.id == null) return;

    this.confirmation
      .supprimer(
        `${d.prenom} ${d.nom}`.trim(),
        'Les tournees deja realisees par ce chauffeur sont conservees.'
      )
      .subscribe(valide => {
        if (!valide) return;

        this.users.deleteDriver(d.id!).subscribe({
          next: () => {
            this.toasts.success('Chauffeur supprime.');
            this.refresh();
          },
        });
      });
  }
}
