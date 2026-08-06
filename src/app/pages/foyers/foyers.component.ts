import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild } from '@angular/core';
import * as L from 'leaflet';
import { FoyersService } from '../../core/services/foyers.service';
import { SecteursService } from '../../core/services/secteurs.service';
import { UsersService } from '../../core/services/users.service';
import { ToastService } from '../../core/services/toast.service';
import { ConfirmationService } from '../../core/services/confirmation.service';
import { Foyer, FoyerPayload } from '../../models/foyer.model';
import { Secteur } from '../../models/tour.model';
import { User } from '../../models/user.model';

/** Centre de Lome, position de repli de la carte. */
const CENTRE_LOME: L.LatLngTuple = [6.1725, 1.2314];

@Component({
  selector: 'app-foyers',
  templateUrl: './foyers.component.html',
  styleUrls: ['./foyers.component.scss'],
})
export class FoyersComponent implements AfterViewInit, OnDestroy {
  @ViewChild('carte') private readonly conteneurCarte!: ElementRef<HTMLDivElement>;

  chargement = true;
  enregistrement = false;

  foyers: Foyer[] = [];
  secteurs: Secteur[] = [];
  clients: User[] = [];

  /** Filtre par quartier ; null signifie « tous ». */
  secteurFiltre: number | null = null;

  selection: Foyer | null = null;
  modalOpen = false;
  edition: Foyer | null = null;

  form = {
    adresse: '',
    repere: '',
    latitude: null as number | null,
    longitude: null as number | null,
    nombrePersonnes: 4,
    clientId: null as number | null,
    secteurNom: '',
  };

  private carte?: L.Map;
  private readonly marqueurs = new Map<number, L.CircleMarker>();
  private couchePosition?: L.LayerGroup;

  constructor(
    private readonly foyersSvc: FoyersService,
    private readonly secteursSvc: SecteursService,
    private readonly users: UsersService,
    private readonly toasts: ToastService,
    private readonly confirmation: ConfirmationService
  ) {}

  ngAfterViewInit(): void {
    this.initialiserCarte();
    this.charger();

    this.secteursSvc.list().subscribe({
      next: s => (this.secteurs = s),
      error: () => (this.secteurs = []),
    });
    this.users.listClients().subscribe({
      next: c => (this.clients = c),
      error: () => (this.clients = []),
    });
  }

  ngOnDestroy(): void {
    this.carte?.remove();
  }

  // ── Carte ────────────────────────────────────────────────────────────

  private initialiserCarte() {
    this.carte = L.map(this.conteneurCarte.nativeElement, {
      center: CENTRE_LOME,
      zoom: 13,
      zoomControl: true,
      attributionControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: 'OpenStreetMap',
    }).addTo(this.carte);

    this.couchePosition = L.layerGroup().addTo(this.carte);

    // Un clic sur la carte pre-remplit les coordonnees du nouveau foyer :
    // c'est la saisie la plus rapide depuis le bureau, en complement de la
    // capture GPS faite sur le terrain par l'application mobile.
    this.carte.on('click', (e: L.LeafletMouseEvent) => {
      if (!this.modalOpen) return;
      this.form.latitude = +e.latlng.lat.toFixed(6);
      this.form.longitude = +e.latlng.lng.toFixed(6);
      this.afficherPointProvisoire(e.latlng.lat, e.latlng.lng);
    });
  }

  private afficherPointProvisoire(lat: number, lng: number) {
    this.couchePosition?.clearLayers();
    L.circleMarker([lat, lng], {
      radius: 9,
      color: '#37a8e0',
      weight: 3,
      fillColor: '#37a8e0',
      fillOpacity: 0.35,
    }).addTo(this.couchePosition!);
  }

  private redessinerMarqueurs() {
    if (!this.carte) return;

    this.marqueurs.forEach(m => m.remove());
    this.marqueurs.clear();

    const visibles = this.foyersFiltres.filter(
      f => f.latitude != null && f.longitude != null
    );

    for (const foyer of visibles) {
      const marqueur = L.circleMarker([foyer.latitude!, foyer.longitude!], {
        radius: 8,
        color: foyer.actif ? '#1b683d' : '#c53434',
        weight: 2,
        fillColor: foyer.actif ? '#2b8355' : '#c53434',
        fillOpacity: 0.75,
      });

      marqueur.bindTooltip(
        `<strong>${this.echapper(foyer.adresse ?? 'Foyer')}</strong><br>${foyer.codeCourt ?? ''}`,
        { direction: 'top', offset: [0, -6] }
      );
      marqueur.on('click', () => (this.selection = foyer));
      marqueur.addTo(this.carte!);

      this.marqueurs.set(foyer.id!, marqueur);
    }

    // Cadrage sur les foyers affiches plutot qu'un zoom fixe.
    if (visibles.length) {
      const limites = L.latLngBounds(
        visibles.map(f => [f.latitude!, f.longitude!] as L.LatLngTuple)
      );
      this.carte.fitBounds(limites, { padding: [40, 40], maxZoom: 16 });
    }
  }

  /** Le contenu vient de la base : on neutralise le HTML dans les infobulles. */
  private echapper(texte: string): string {
    const div = document.createElement('div');
    div.textContent = texte;
    return div.innerHTML;
  }

  // ── Donnees ──────────────────────────────────────────────────────────

  charger() {
    this.chargement = true;
    this.foyersSvc.list().subscribe({
      next: list => {
        this.foyers = list;
        this.chargement = false;
        this.redessinerMarqueurs();
      },
      error: () => {
        this.foyers = [];
        this.chargement = false;
      },
    });
  }

  get foyersFiltres(): Foyer[] {
    if (this.secteurFiltre == null) return this.foyers;
    return this.foyers.filter(f => f.secteurId === this.secteurFiltre);
  }

  get totalPersonnes(): number {
    return this.foyersFiltres.reduce((n, f) => n + (f.nombrePersonnes ?? 0), 0);
  }

  get sansCoordonnees(): number {
    return this.foyersFiltres.filter(f => f.latitude == null).length;
  }

  filtrer(secteurId: number | null) {
    this.secteurFiltre = secteurId;
    this.selection = null;
    this.redessinerMarqueurs();
  }

  centrerSur(foyer: Foyer) {
    this.selection = foyer;
    if (foyer.latitude == null || foyer.longitude == null) {
      this.toasts.warning("Ce foyer n'a pas encore de position GPS.");
      return;
    }
    this.carte?.setView([foyer.latitude, foyer.longitude], 18, { animate: true });
    this.marqueurs.get(foyer.id!)?.openTooltip();
  }

  // ── Formulaire ───────────────────────────────────────────────────────

  ouvrirCreation() {
    this.edition = null;
    this.form = {
      adresse: '',
      repere: '',
      latitude: null,
      longitude: null,
      nombrePersonnes: 4,
      clientId: null,
      secteurNom: this.secteurs[0]?.nom_secteur ?? '',
    };
    this.couchePosition?.clearLayers();
    this.modalOpen = true;
  }

  ouvrirEdition(foyer: Foyer) {
    this.edition = foyer;
    this.form = {
      adresse: foyer.adresse ?? '',
      repere: foyer.repere ?? '',
      latitude: foyer.latitude ?? null,
      longitude: foyer.longitude ?? null,
      nombrePersonnes: foyer.nombrePersonnes ?? 4,
      clientId: foyer.clientId ?? null,
      secteurNom: foyer.secteurNom ?? '',
    };
    if (foyer.latitude != null && foyer.longitude != null) {
      this.afficherPointProvisoire(foyer.latitude, foyer.longitude);
    }
    this.modalOpen = true;
  }

  fermer() {
    this.modalOpen = false;
    this.couchePosition?.clearLayers();
  }

  enregistrer() {
    if (this.form.latitude == null || this.form.longitude == null) {
      this.toasts.warning('Cliquez sur la carte pour positionner le foyer.');
      return;
    }

    const payload: FoyerPayload = {
      adresse: this.form.adresse.trim(),
      repere: this.form.repere.trim(),
      latitude: this.form.latitude,
      longitude: this.form.longitude,
      nombrePersonnes: Number(this.form.nombrePersonnes) || 0,
      clientId: this.form.clientId,
      secteurNom: this.form.secteurNom.trim() || undefined,
    };

    this.enregistrement = true;
    this.foyersSvc.save(payload, this.edition?.id).subscribe({
      next: () => {
        this.enregistrement = false;
        this.fermer();
        this.toasts.success(this.edition ? 'Foyer mis a jour.' : 'Foyer enregistre.');
        this.charger();
        this.secteursSvc.list().subscribe(s => (this.secteurs = s));
      },
      error: () => { this.enregistrement = false; },
    });
  }

  supprimer(foyer: Foyer) {
    if (!foyer.id) return;

    this.confirmation
      .supprimer(
        foyer.adresse || foyer.codeCourt || 'Foyer',
        'Le point de collecte disparaitra de la carte et des tournees.'
      )
      .subscribe(valide => {
        if (!valide) return;

        this.foyersSvc.delete(foyer.id!).subscribe({
          next: () => {
            this.toasts.success('Foyer supprime.');
            this.selection = null;
            this.charger();
          },
        });
      });
  }
}
