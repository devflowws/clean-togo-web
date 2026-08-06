import { Component, OnInit } from '@angular/core';
import { AuthService, CurrentUser } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { initialesDe } from '../../shared/initiales';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss'],
})
export class ProfileComponent implements OnInit {
  chargement = true;
  enregistrement = false;

  profil: CurrentUser | null = null;

  editOpen = false;
  passOpen = false;
  motDePasseVisible = false;

  editForm = {
    nom: '',
    prenom: '',
    email: '',
    username: '',
    phone: '',
    quartier: '',
  };

  passForm = { ancien: '', nouveau: '', confirmation: '' };

  constructor(
    private readonly auth: AuthService,
    private readonly toasts: ToastService
  ) {}

  ngOnInit(): void {
    this.recharger();
  }

  /**
   * Le profil provient desormais de GET /api/auth/me.
   *
   * L'ancienne version appelait `this.store.getAdminAccount()` sur un champ
   * jamais initialise : la page levait « Cannot read properties of
   * undefined » a chaque ouverture.
   */
  recharger() {
    this.chargement = true;
    this.auth.loadProfile().subscribe({
      next: p => {
        this.profil = p;
        this.chargement = false;
      },
      error: () => {
        this.profil = this.auth.currentUser();
        this.chargement = false;
      },
    });
  }

  get initiales(): string {
    return initialesDe(this.profil as any);
  }

  libelleRole(role?: string): string {
    switch (role) {
      case 'ADMIN':     return 'Administrateur';
      case 'CHAUFFEUR': return 'Chauffeur';
      case 'CLIENT':    return 'Client';
      default:          return role ?? 'Non defini';
    }
  }

  // ── Modification du profil ───────────────────────────────────────────

  ouvrirEdition() {
    const p = this.profil;
    this.editForm = {
      nom:      p?.nom ?? '',
      prenom:   p?.prenom ?? '',
      email:    p?.email ?? '',
      username: p?.username ?? '',
      phone:    p?.phone ?? '',
      quartier: p?.quartier ?? '',
    };
    this.editOpen = true;
  }

  enregistrerProfil() {
    if (!this.editForm.email.trim()) {
      this.toasts.warning("L'adresse email est obligatoire.");
      return;
    }

    this.enregistrement = true;
    this.auth.mettreAJourProfil({
      nom:      this.editForm.nom.trim(),
      prenom:   this.editForm.prenom.trim(),
      email:    this.editForm.email.trim(),
      username: this.editForm.username.trim(),
      phone:    this.editForm.phone.trim(),
      quartier: this.editForm.quartier.trim() || undefined,
    }).subscribe({
      next: p => {
        this.profil = p;
        this.enregistrement = false;
        this.editOpen = false;
        this.toasts.success('Profil mis a jour.');
      },
      error: () => { this.enregistrement = false; },
    });
  }

  // ── Changement de mot de passe ───────────────────────────────────────

  ouvrirMotDePasse() {
    this.passForm = { ancien: '', nouveau: '', confirmation: '' };
    this.motDePasseVisible = false;
    this.passOpen = true;
  }

  enregistrerMotDePasse() {
    if (!this.passForm.ancien || !this.passForm.nouveau) {
      this.toasts.warning('Renseignez tous les champs.');
      return;
    }
    if (this.passForm.nouveau !== this.passForm.confirmation) {
      this.toasts.warning('La confirmation ne correspond pas.');
      return;
    }

    this.enregistrement = true;
    this.auth.changerMotDePasse({
      ancienMotDePasse: this.passForm.ancien,
      nouveauMotDePasse: this.passForm.nouveau,
    }).subscribe({
      next: r => {
        this.enregistrement = false;
        this.passOpen = false;
        this.toasts.success(r.message);
      },
      // Le message precis de la politique est deja affiche par
      // l'ErrorInterceptor a partir de la reponse du backend.
      error: () => { this.enregistrement = false; },
    });
  }

  fermer() {
    this.editOpen = false;
    this.passOpen = false;
  }
}
