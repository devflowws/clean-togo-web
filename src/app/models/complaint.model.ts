// ================================================================
//  COMPLAINT MODEL — Aligne avec Commentaire_Reclamation (backend)
//  Champs : id, objet, description, statut, note, dateCreation, clientId
// ================================================================

/** Valeurs de l'enum StatutReclamation cote backend. */
export type StatutReclamation = 'OUVERTE' | 'EN_COURS' | 'RESOLUE';

export type LibelleReclamation = 'Ouverte' | 'En cours' | 'Resolue';

export const STATUT_RECLAMATION_LIBELLE: Record<StatutReclamation, LibelleReclamation> = {
  OUVERTE:  'Ouverte',
  EN_COURS: 'En cours',
  RESOLUE:  'Resolue',
};

export interface Complaint {
  id?: number | string;

  /** Champ backend "objet". */
  objet: string;
  /** Champ backend "description". */
  description: string;

  statut?: StatutReclamation;

  /** Note de satisfaction facultative, de 1 a 5. */
  note?: number | null;

  /** Date ISO renvoyee par le backend. */
  dateCreation?: string;

  /** Expose par le getter getClientId() de l'entite. */
  clientId?: number | string | null;
}
