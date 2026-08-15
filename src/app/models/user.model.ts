// ================================================================
//  USER MODEL — Aligné avec Utilisateur (backend)
//  Champs backend : id, nom, prenom, email, username, phone, statut, role
//  Client    extends Utilisateur + quartier, foyers[]
//  Chauffeur extends Utilisateur + quartier, permis
//
//  Note : `password` n'est plus jamais renvoyé par l'API (WRITE_ONLY).
// ================================================================

export type UserRole = 'CLIENT' | 'CHAUFFEUR' | 'ADMIN';

export interface User {
  id?: number | string;
  nom: string;
  prenom: string;
  email: string;
  username?: string;
  phone: string;         // backend : "phone" (pas numeroTelephone)
  password?: string;     // uniquement en écriture
  statut: boolean;       // backend : boolean
  role: UserRole;

  /** Client et Chauffeur uniquement. */
  quartier?: string;
  /** Chauffeur uniquement. */
  permis?: string;

  /** Calculé côté front. */
  fullName?: string;

  // Champs présents dans les maquettes mais absents du backend.
  // Laissés optionnels tant que la facturation n'est pas implémentée.
  abonnement?: string;
  status?: string;
}

// Utilisé pour créer un CLIENT ou un CHAUFFEUR via /api/auth/register
export interface RegisterRequest {
  nom: string;
  prenom: string;
  email: string;
  username: string;
  phone: string;
  quartier: string;
  password?: string;
  role: UserRole;
  statut: boolean;
  permis?: string;
}
