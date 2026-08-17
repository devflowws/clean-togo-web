// ================================================================
//  TOUR MODEL — Aligné avec CourseResponse (backend)
//  GET /courses/findAll renvoie désormais :
//  { id, date_passage, dateISO, chauffeurId, chauffeurNom,
//    secteurs[], quartier, foyersCount, statut, heureDebut, heureFin }
// ================================================================

export interface Secteur {
  id?: number | string;
  nom_secteur: string;
}

/** Valeurs de l'enum StatutCourse côté backend. */
export type StatutCourse = 'PLANIFIEE' | 'EN_COURS' | 'TERMINEE' | 'ANNULEE';

/** Libellés affichés dans l'interface. */
export type TourStatusLabel = 'Planifiée' | 'En cours' | 'Terminée' | 'Annulée';

export const STATUT_VERS_LIBELLE: Record<StatutCourse, TourStatusLabel> = {
  PLANIFIEE: 'Planifiée',
  EN_COURS:  'En cours',
  TERMINEE:  'Terminée',
  ANNULEE:   'Annulée',
};

export const LIBELLE_VERS_STATUT: Record<TourStatusLabel, StatutCourse> = {
  'Planifiée': 'PLANIFIEE',
  'En cours':  'EN_COURS',
  'Terminée':  'TERMINEE',
  'Annulée':   'ANNULEE',
};

export interface Tour {
  id?: number | string;

  /** Format "yyyy-MM-dd". */
  date_passage?: string;
  dateISO?: string;

  /** Exposé explicitement par le backend (l'entité le masquait via @JsonIgnore). */
  chauffeurId?: number | string | null;
  chauffeurNom?: string | null;

  secteurs?: Secteur[];
  /** Libellé concaténé des quartiers, calculé côté backend. */
  quartier?: string | null;

  foyersCount?: number | null;
  statut?: StatutCourse | null;
  heureDebut?: string | null;
  heureFin?: string | null;

  /** Libellé français dérivé de `statut`, ajouté par ToursService. */
  status?: TourStatusLabel;
}

/** Payload attendu par POST /courses/save et PUT /courses/update/{id}.
 *  Le nombre de foyers n'est plus utilisé côté planification, mais on le garde
 *  optionnel pour rester compatible avec d'anciens appels et les payloads
 *  legacy du front.
 */
export interface TourPayload {
  date_passage: string;
  chauffeurId: number | null;
  secteurs: string[];
  foyersCount?: number | null;
  statut?: StatutCourse;
  heureDebut?: string | null;
  heureFin?: string | null;
}
