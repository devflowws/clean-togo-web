// ================================================================
//  FOYER MODEL — Aligne avec FoyerResponse (backend)
//
//  Le code de localisation est derive des coordonnees par le serveur :
//  il n'est jamais envoye depuis le client, pour qu'il ne puisse pas
//  diverger de la position reelle.
// ================================================================

export interface Foyer {
  id?: number;

  adresse?: string;
  /** Point de repere en langage courant. */
  repere?: string;

  latitude?: number;
  longitude?: number;

  /** Code complet, ex. « 6FR346JF+Q4 ». */
  codeLocalisation?: string;
  /** Forme abregee, utilisable a l'oral dans Lome. */
  codeCourt?: string;

  nombrePersonnes?: number;
  actif?: boolean;

  clientId?: number | null;
  clientNom?: string | null;

  secteurId?: number | null;
  secteurNom?: string | null;

  /** Renseigne uniquement par les recherches de proximite. */
  distanceMetres?: number | null;
}

/** Payload attendu par POST /foyers/save et PUT /foyers/update/{id}. */
export interface FoyerPayload {
  adresse?: string;
  repere?: string;
  latitude?: number;
  longitude?: number;
  nombrePersonnes?: number;
  actif?: boolean;
  clientId?: number | null;
  secteurId?: number | null;
  secteurNom?: string;
}
