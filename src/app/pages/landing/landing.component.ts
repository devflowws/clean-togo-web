import { AfterViewInit, Component, ElementRef, HostListener, OnDestroy, ViewChild } from '@angular/core';

interface Atout {
  icone: string;
  titre: string;
  texte: string;
}

interface Etape {
  numero: string;
  titre: string;
  texte: string;
}

@Component({
  selector: 'app-landing',
  templateUrl: './landing.component.html',
  styleUrls: ['./landing.component.scss'],
})
export class LandingComponent implements AfterViewInit, OnDestroy {
  @ViewChild('hero') private readonly hero!: ElementRef<HTMLElement>;

  /** Progression du defilement, de 0 a 1, sur la hauteur du hero. */
  progression = 0;

  /** Passe la barre de navigation en verre depoli une fois la page defilee. */
  navCondensee = false;

  /** Progression de lecture de la page entiere, de 0 a 1. */
  progressionPage = 0;

  /** Le retour en haut n'apparait qu'une fois le hero depasse. */
  boutonHautVisible = false;

  /** Perimetre du cercle de rayon 23 utilise comme jauge circulaire. */
  readonly perimetreAnneau = 2 * Math.PI * 23;

  private observateur?: IntersectionObserver;

  readonly atouts: Atout[] = [
    {
      icone: 'localisation',
      titre: 'Chaque foyer a une adresse',
      texte:
        "A Lome, on se repere a la pharmacie du carrefour. Chaque foyer recoit " +
        "un code court, derive de ses coordonnees GPS, qui se dicte au telephone " +
        "et se retrouve sur une carte.",
    },
    {
      icone: 'tournees',
      titre: 'Des tournees qui tiennent',
      texte:
        "Planification hebdomadaire, affectation des chauffeurs, suivi du statut " +
        "en temps reel. Plus de camion qui passe deux fois dans la meme rue.",
    },
    {
      icone: 'finances',
      titre: 'Abonnements et paiements',
      texte:
        "Suivi des reglements, relance des impayes, historique par foyer. " +
        "Les recettes cessent d'etre une estimation.",
    },
    {
      icone: 'reclamations',
      titre: 'La parole des habitants',
      texte:
        "Un signalement depuis le telephone arrive directement chez " +
        "l'administrateur, avec un statut de traitement que le client peut suivre.",
    },
  ];

  readonly etapes: Etape[] = [
    {
      numero: '01',
      titre: 'Le foyer s\'inscrit',
      texte:
        "Depuis l'application, l'habitant enregistre son foyer et capte sa " +
        "position. Un code de localisation est genere aussitot.",
    },
    {
      numero: '02',
      titre: 'La tournee se planifie',
      texte:
        "L'administrateur compose la semaine quartier par quartier et affecte " +
        "un chauffeur a chaque passage.",
    },
    {
      numero: '03',
      titre: 'La collecte se fait',
      texte:
        "Le chauffeur suit sa feuille de route sur carte. Chaque foyer servi " +
        "est marque, chaque incident remonte.",
    },
  ];

  ngAfterViewInit(): void {
    this.mettreAJourProgression();
    this.observerSections();
  }

  ngOnDestroy(): void {
    this.observateur?.disconnect();
  }

  @HostListener('window:scroll')
  onScroll() {
    this.mettreAJourProgression();
  }

  /**
   * Le logo grandit et la photo se decale legerement au defilement.
   * Le rapport est borne a 1 pour que l'effet se stabilise une fois le
   * hero depasse.
   */
  private mettreAJourProgression() {
    const hauteur = this.hero?.nativeElement.offsetHeight || window.innerHeight;
    this.progression = Math.min(1, window.scrollY / hauteur);
    this.navCondensee = window.scrollY > 60;

    // Progression sur toute la page, pour la jauge du retour en haut.
    // Le denominateur peut valoir zero si la page tient dans l'ecran.
    const defilable =
      document.documentElement.scrollHeight - window.innerHeight;
    this.progressionPage =
      defilable > 0 ? Math.min(1, Math.max(0, window.scrollY / defilable)) : 0;

    this.boutonHautVisible = window.scrollY > window.innerHeight * 0.6;
  }

  /** Portion restante de l'anneau : il se referme a mesure qu'on descend. */
  get offsetAnneau(): number {
    return this.perimetreAnneau * (1 - this.progressionPage);
  }

  remonter() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  get decalageFond(): number {
    return this.progression * 60;
  }

  get opaciteHero(): number {
    return 1 - this.progression * 0.6;
  }

  /** Revele les sections a mesure qu'elles entrent dans le champ. */
  private observerSections() {
    const cibles = document.querySelectorAll('[data-reveler]');
    if (!('IntersectionObserver' in window)) {
      cibles.forEach(c => c.classList.add('est-visible'));
      return;
    }

    this.observateur = new IntersectionObserver(
      entrees => {
        for (const entree of entrees) {
          if (entree.isIntersecting) {
            entree.target.classList.add('est-visible');
            this.observateur?.unobserve(entree.target);
          }
        }
      },
      { threshold: 0.15, rootMargin: '0px 0px -60px 0px' }
    );

    cibles.forEach(c => this.observateur!.observe(c));
  }

  allerA(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}
