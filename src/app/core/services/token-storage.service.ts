import { Injectable } from '@angular/core';

const CLE_ACCES = 'cleantogo_token';
const CLE_RENOUVELLEMENT = 'cleantogo_refresh_token';

/**
 * Conservation des jetons d'authentification.
 *
 * Le jeton d'acces est de courte duree ; le jeton de renouvellement permet
 * d'en obtenir un nouveau sans redemander les identifiants.
 */
@Injectable({ providedIn: 'root' })
export class TokenStorageService {

  get(): string | null {
    return localStorage.getItem(CLE_ACCES);
  }

  set(token: string) {
    localStorage.setItem(CLE_ACCES, token);
  }

  getRefresh(): string | null {
    return localStorage.getItem(CLE_RENOUVELLEMENT);
  }

  setRefresh(token: string) {
    localStorage.setItem(CLE_RENOUVELLEMENT, token);
  }

  clear() {
    localStorage.removeItem(CLE_ACCES);
    localStorage.removeItem(CLE_RENOUVELLEMENT);
  }
}
