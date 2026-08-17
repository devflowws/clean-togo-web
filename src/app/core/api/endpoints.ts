// ================================================================
//  ENDPOINTS — Alignés 100% avec le backend Spring Boot CleanTogo
//
//  Auth     : POST /api/auth/authenticate  | POST /api/auth/register
//  Clients  : GET/PUT/DELETE /clients/findAll | /clients/findById/{id} | /clients/update/{id} | /clients/delete/{id}
//  Chauffeurs: /chauffeurs/...
//  Courses  : /courses/findAll | /courses/save | /courses/update/{id} | /courses/delete/{id}
//  Paiements: /paiements/findAll | /paiements/save | ...
//  Reclamations: /commentaireReclamations/findAll | /commentaireReclamations/save | ...
//  Secteurs : /secteurs/findAll | ...
//  Foyers   : /foyers/findAll | ...
//  Utilisateurs: /utilisateurs/findAll | /utilisateurs/update/{id} | ...
// ================================================================

// ATTENTION : Changez selon votre environnement :
//   Dev local → 'http://localhost:8080'
//   Prod      → 'https://api.cleantogo.tg'
const base = 'http://localhost:8080';

export const API = {
  base,

  // ── AUTH ──────────────────────────────────────────────────────
  auth: {
    login:    `${base}/api/auth/authenticate`,
    register: `${base}/api/auth/register`,
    refresh:  `${base}/api/auth/refresh`,
    me:       `${base}/api/auth/me`,
    changerMotDePasse: `${base}/api/auth/change-password`,
    // Pas de /auth/me → profil chargé via /utilisateurs/findAll filtre email
  },

  // ── UTILISATEURS ──────────────────────────────────────────────
  utilisateurs: {
    findAll:          `${base}/utilisateurs/findAll`,
    findById: (id: string | number) => `${base}/utilisateurs/findById/${id}`,
    update:   (id: string | number) => `${base}/utilisateurs/update/${id}`,
    delete:   (id: string | number) => `${base}/utilisateurs/delete/${id}`,
  },

  // ── CLIENTS ───────────────────────────────────────────────────
  clients: {
    findAll:          `${base}/clients/findAll`,
    findById: (id: string | number) => `${base}/clients/findById/${id}`,
    update:   (id: string | number) => `${base}/clients/update/${id}`,
    delete:   (id: string | number) => `${base}/clients/delete/${id}`,
  },

  // ── CHAUFFEURS (drivers) ───────────────────────────────────────
  chauffeurs: {
    findAll:          `${base}/chauffeurs/findAll`,
    findById: (id: string | number) => `${base}/chauffeurs/findById/${id}`,
    update:   (id: string | number) => `${base}/chauffeurs/update/${id}`,
    delete:   (id: string | number) => `${base}/chauffeurs/delete/${id}`,
  },

  // ── COURSES (tours/passages) ───────────────────────────────────
  courses: {
    findAll:          `${base}/courses/findAll`,
    findById: (id: string | number) => `${base}/courses/findById/${id}`,
    save:             `${base}/courses/save`,
    update:   (id: string | number) => `${base}/courses/update/${id}`,
    delete:   (id: string | number) => `${base}/courses/delete/${id}`,
    // Vue semaine : /courses/semaine?debut=YYYY-MM-DD&fin=YYYY-MM-DD
    semaine:  (debut: string, fin: string) => `${base}/courses/semaine?debut=${debut}&fin=${fin}`,
    parChauffeur: (id: string | number) => `${base}/courses/chauffeur/${id}`,
    affecterChauffeur: (id: string | number) => `${base}/courses/${id}/chauffeur`,
    changerStatut:     (id: string | number) => `${base}/courses/${id}/statut`,
  },

  passages: {
    findAll: `${base}/passages`,
  },

  // ── PAIEMENTS ─────────────────────────────────────────────────
  paiements: {
    findAll:          `${base}/paiements/findAll`,
    findById: (id: string | number) => `${base}/paiements/findById/${id}`,
    save:             `${base}/paiements/save`,
    update:   (id: string | number) => `${base}/paiements/update/${id}`,
    delete:   (id: string | number) => `${base}/paiements/delete/${id}`,
  },

  // ── RECLAMATIONS (complaints) ──────────────────────────────────
  reclamations: {
    findAll:          `${base}/commentaireReclamations/findAll`,
    findById: (id: string | number) => `${base}/commentaireReclamations/findById/${id}`,
    save:             `${base}/commentaireReclamations/save`,
    update:   (id: string | number) => `${base}/commentaireReclamations/update/${id}`,
    delete:   (id: string | number) => `${base}/commentaireReclamations/delete/${id}`,
  },

  // ── SECTEURS (zones) ──────────────────────────────────────────
  secteurs: {
    findAll:          `${base}/secteurs/findAll`,
    findById: (id: string | number) => `${base}/secteurs/findById/${id}`,
    save:             `${base}/secteurs/save`,
    update:   (id: string | number) => `${base}/secteurs/update/${id}`,
    delete:   (id: string | number) => `${base}/secteurs/delete/${id}`,
  },

  // ── FOYERS (points de collecte geolocalises) ──────────────────
  foyers: {
    findAll:          `${base}/foyers/findAll`,
    findById: (id: string | number) => `${base}/foyers/findById/${id}`,
    save:             `${base}/foyers/save`,
    update:   (id: string | number) => `${base}/foyers/update/${id}`,
    delete:   (id: string | number) => `${base}/foyers/delete/${id}`,
    parSecteur: (id: string | number) => `${base}/foyers/secteur/${id}`,
    parClient:  (id: string | number) => `${base}/foyers/client/${id}`,
    parCode:    (code: string) => `${base}/foyers/code/${encodeURIComponent(code)}`,
    // Recherche de proximite : /foyers/proximite?lat=..&lng=..&rayon=..
    proximite:  (lat: number, lng: number, rayon: number) =>
      `${base}/foyers/proximite?lat=${lat}&lng=${lng}&rayon=${rayon}`,
  },
};
