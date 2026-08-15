import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of, tap } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { API } from '../api/endpoints';
import { TokenStorageService } from './token-storage.service';

export interface LoginRequest { email: string; password: string; }

/** Reponse de /api/auth/authenticate et /api/auth/refresh. */
export interface LoginResponse {
  id?:           number;
  token:         string;
  refreshToken?: string;
  expiresIn?:    number;
  username?:     string;
  email?:        string;
  role?:         string;
  motDePasseInitial?: string;
}

/** Profil renvoye par /api/auth/me. */
export interface CurrentUser {
  id?:        number | string;
  fullName:   string;
  email:      string;
  role?:      string;
  nom?:       string;
  prenom?:    string;
  username?:  string;
  phone?:     string;
  quartier?:  string | null;
  permis?:    string | null;
  statut?:    boolean;
}

export interface ChangementMotDePasse {
  ancienMotDePasse: string;
  nouveauMotDePasse: string;
}

const USER_KEY = 'cleantogo_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly user$ = new BehaviorSubject<CurrentUser | null>(this.readUser());

  constructor(
    private readonly http: HttpClient,
    private readonly tokens: TokenStorageService
  ) {}

  // ── Connexion ──────────────────────────────────────────────────────

  login(payload: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(API.auth.login, payload).pipe(
      tap(res => this.enregistrerSession(res, payload.email))
    );
  }

  /** Echange le jeton de renouvellement contre un nouveau jeton d'acces. */
  renouveler(): Observable<LoginResponse | null> {
    const refreshToken = this.tokens.getRefresh();
    if (!refreshToken) return of(null);

    return this.http.post<LoginResponse>(API.auth.refresh, { refreshToken }).pipe(
      tap(res => this.enregistrerSession(res)),
      catchError(() => {
        this.logout();
        return of(null);
      })
    );
  }

  private enregistrerSession(res: LoginResponse, emailDeSecours?: string) {
    if (res?.token) this.tokens.set(res.token);
    if (res?.refreshToken) this.tokens.setRefresh(res.refreshToken);

    this.setUser({
      id:       res.id,
      fullName: res.username ?? res.email ?? 'Administrateur',
      email:    res.email ?? emailDeSecours ?? '',
      role:     res.role,
    });
  }

  // ── Profil ─────────────────────────────────────────────────────────

  /**
   * GET /api/auth/me
   *
   * L'ancienne version chargeait /utilisateurs/findAll puis filtrait par
   * email cote navigateur : tout l'annuaire transitait pour afficher une
   * seule fiche, et un compte non-administrateur n'y a desormais plus acces.
   */
  loadProfile(): Observable<CurrentUser | null> {
    return this.http.get<CurrentUser>(API.auth.me).pipe(
      map(profil => {
        this.setUser(profil);
        return profil;
      }),
      catchError(() => of(this.readUser()))
    );
  }

  mettreAJourProfil(donnees: Partial<CurrentUser>): Observable<CurrentUser> {
    return this.http.put<CurrentUser>(API.auth.me, donnees).pipe(
      tap(profil => this.setUser(profil))
    );
  }

  changerMotDePasse(payload: ChangementMotDePasse): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(API.auth.changerMotDePasse, payload);
  }

  // ── Session ────────────────────────────────────────────────────────

  logout() {
    this.tokens.clear();
    localStorage.removeItem(USER_KEY);
    this.user$.next(null);
  }

  token(): string | null { return this.tokens.get(); }

  /**
   * Le jeton d'acces ne dure qu'une heure. Une session reste valable tant
   * qu'un jeton de renouvellement est disponible : l'intercepteur s'en sert
   * pour obtenir un nouveau jeton de maniere transparente.
   */
  isAuthenticated(): boolean {
    const token = this.token();
    if (!token) return false;

    if (!this.estExpire(token)) return true;
    return !!this.tokens.getRefresh();
  }

  estExpire(token: string): boolean {
    const expiration = this.expirationDu(token);
    if (expiration === null) return false; // jeton illisible : le backend tranchera
    return Date.now() >= expiration;
  }

  /** Date d'expiration en millisecondes, ou null si illisible. */
  private expirationDu(token: string): number | null {
    try {
      const payload = token.split('.')[1];
      if (!payload) return null;
      const json = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')));
      return typeof json?.exp === 'number' ? json.exp * 1000 : null;
    } catch {
      return null;
    }
  }

  currentUser(): CurrentUser | null { return this.user$.value; }
  userChanges(): Observable<CurrentUser | null> { return this.user$.asObservable(); }

  estAdmin(): boolean { return this.currentUser()?.role === 'ADMIN'; }

  private setUser(u: CurrentUser) {
    localStorage.setItem(USER_KEY, JSON.stringify(u));
    this.user$.next(u);
  }

  private readUser(): CurrentUser | null {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }
}
