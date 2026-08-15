import { Injectable } from '@angular/core';
import {
  HttpClient,
  HttpErrorResponse,
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
} from '@angular/common/http';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { catchError, filter, switchMap, take } from 'rxjs/operators';
import { TokenStorageService } from '../services/token-storage.service';
import { API } from '../api/endpoints';

/**
 * Ajoute le jeton d'acces a chaque requete et le renouvelle de maniere
 * transparente lorsqu'il a expire.
 *
 * Le jeton d'acces ne dure qu'une heure : sans ce renouvellement, une
 * session active serait interrompue toutes les heures.
 */
@Injectable()
export class AuthInterceptor implements HttpInterceptor {

  /** Empeche plusieurs renouvellements simultanes. */
  private renouvellementEnCours = false;
  private readonly nouveauJeton$ = new BehaviorSubject<string | null>(null);

  constructor(
    private readonly tokens: TokenStorageService,
    private readonly http: HttpClient
  ) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    // Seules la connexion et le renouvellement sont anonymes. La creation
    // d'un compte est reservee a un administrateur et doit donc porter son
    // jeton d'acces.
    if (this.estRouteAuthentification(req.url)) {
      return next.handle(req);
    }

    const token = this.tokens.get();
    const requete = token ? this.avecJeton(req, token) : req;

    return next.handle(requete).pipe(
      catchError((err: HttpErrorResponse) => {
        if (err.status === 401 && this.tokens.getRefresh()) {
          return this.renouvelerPuisRejouer(req, next);
        }
        return throwError(() => err);
      })
    );
  }

  private estRouteAuthentification(url: string): boolean {
    return url.includes('/api/auth/authenticate')
        || url.includes('/api/auth/refresh');
  }

  private avecJeton(req: HttpRequest<any>, token: string): HttpRequest<any> {
    return req.clone({ setHeaders: { Authorization: `Bearer ${token}` } });
  }

  private renouvelerPuisRejouer(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    // Un renouvellement est deja lance : on attend son resultat plutot que
    // d'en declencher un par requete en echec.
    if (this.renouvellementEnCours) {
      return this.nouveauJeton$.pipe(
        filter((t): t is string => t !== null),
        take(1),
        switchMap(token => next.handle(this.avecJeton(req, token)))
      );
    }

    this.renouvellementEnCours = true;
    this.nouveauJeton$.next(null);

    const refreshToken = this.tokens.getRefresh();

    return this.http.post<{ token: string; refreshToken?: string }>(
      API.auth.refresh, { refreshToken }
    ).pipe(
      switchMap(reponse => {
        this.tokens.set(reponse.token);
        if (reponse.refreshToken) {
          this.tokens.setRefresh(reponse.refreshToken);
        }

        this.renouvellementEnCours = false;
        this.nouveauJeton$.next(reponse.token);

        return next.handle(this.avecJeton(req, reponse.token));
      }),
      catchError(err => {
        // Le renouvellement a echoue : la session est definitivement close.
        this.renouvellementEnCours = false;
        this.tokens.clear();
        return throwError(() => err);
      })
    );
  }
}
