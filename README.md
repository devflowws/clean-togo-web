# CleanTogo Admin — Dashboard Angular

Dashboard web d'administration de la plateforme CleanTogo (gestion de la
collecte des déchets à Lomé). Consomme le backend Spring Boot `CleanTogoBackend`.

## Démarrer

1) Lancer le backend Spring Boot sur `http://localhost:8080`
2) Lancer Angular :

```bash
npm install
ng serve -o
```

L'URL du backend est définie dans `src/app/core/api/endpoints.ts` (constante `base`).

## Endpoints réellement exposés par le backend

> Les routes du backend ne sont **pas** préfixées par `/api` (sauf l'authentification)
> et suivent le style `findAll` / `save` / `update/{id}` / `delete/{id}`.
> La source de vérité est `src/app/core/api/endpoints.ts`.

### Auth
- `POST /api/auth/authenticate` → `{ token, username, email, role }`
- `POST /api/auth/register`
- Pas de `/api/auth/me` : le profil est retrouvé via `/utilisateurs/findAll` filtré sur l'email.

### Dashboard
Pas d'endpoint dédié. `DashboardService` agrège côté front les appels
`/clients/findAll`, `/chauffeurs/findAll`, `/courses/findAll`, `/paiements/findAll`.

### CRUD
| Domaine | Base |
|---|---|
| Clients | `/clients/…` |
| Chauffeurs | `/chauffeurs/…` |
| Tournées (Courses) | `/courses/…` |
| Quartiers (Secteurs) | `/secteurs/…` |
| Foyers | `/foyers/…` |
| Paiements | `/paiements/…` |
| Réclamations | `/commentaireReclamations/…` |
| Utilisateurs | `/utilisateurs/…` |

### Planification des tournées
En plus du CRUD, `/courses` expose :

- `GET  /courses/semaine?debut=YYYY-MM-DD&fin=YYYY-MM-DD` — vue semaine
- `GET  /courses/chauffeur/{id}` — tournées d'un chauffeur (app mobile)
- `PUT  /courses/{id}/chauffeur` — `{ "chauffeurId": 3 }` (ou `null`)
- `PUT  /courses/{id}/statut` — `{ "statut": "EN_COURS" }`

Statuts possibles : `PLANIFIEE`, `EN_COURS`, `TERMINEE`, `ANNULEE`.

Le payload de création/modification d'une tournée (`CourseRequest`) attend les
quartiers sous forme de **noms** ; le backend les résout vers le référentiel
`Secteur` et crée les entrées manquantes :

```json
{
  "date_passage": "2026-08-03",
  "chauffeurId": 3,
  "secteurs": ["Bè", "Tokoin"],
  "foyersCount": 40,
  "statut": "PLANIFIEE"
}
```

## Intercepteurs HTTP

| Fichier | Rôle |
|---|---|
| `core/http/auth.interceptor.ts` | Ajoute `Authorization: Bearer <token>` |
| `core/http/error.interceptor.ts` | Affiche les erreurs en toast, déconnecte sur 401/403 |

Les notifications sont rendues par `<app-toast-host>` (déclaré dans `app.component.html`).

## Points d'attention

- `core/services/mock-store.service.ts` est **déprécié** et n'est plus utilisé.
- `core/config/app-config.ts` contient des identifiants de démo inutilisés.
