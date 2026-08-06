import { Injectable } from '@angular/core';
import {
  HttpInterceptor,
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpErrorResponse,
} from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { ToastService } from '../services/toast.service';
import { TokenStorageService } from '../services/token-storage.service';

/**
 * Transforme les erreurs HTTP silencieuses en messages visibles.
 *
 * Sans cet intercepteur, un backend éteint ou un token expiré se traduisait
 * par un écran vide sans la moindre indication — c'était l'amplificateur
 * principal des « rien ne s'affiche ».
 */
@Injectable()
export class ErrorInterceptor implements HttpInterceptor {
  constructor(
    private toasts: ToastService,
    private tokens: TokenStorageService,
    private router: Router
  ) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    return next.handle(req).pipe(
      catchError((err: HttpErrorResponse) => {
        this.toasts.error(this.message(err));

        // Seul un 401 remonte jusqu'ici : AuthInterceptor a deja tente le
        // renouvellement en amont et l'a echoue. La session est donc close.
        // Un 403 n'est pas un probleme de session mais de droits : rediriger
        // vers le login n'aurait aucun sens et ferait boucler l'utilisateur.
        if (err.status === 401) {
          this.tokens.clear();
          this.router.navigate(['/login']);
        }

        return throwError(() => err);
      })
    );
  }

  private message(err: HttpErrorResponse): string {
    if (err.status === 0) {
      return "Impossible de joindre le serveur. Vérifiez que le backend est démarré sur le port 8080.";
    }
    if (err.status === 401) {
      return 'Session expirée, veuillez vous reconnecter.';
    }
    if (err.status === 403) {
      return "Accès refusé : vous n'avez pas les droits nécessaires.";
    }
    if (err.status === 404) {
      return 'Ressource introuvable.';
    }

    const detail =
      typeof err.error === 'string'
        ? err.error
        : err.error?.message ?? err.message;

    if (err.status >= 500) {
      return `Erreur serveur (${err.status}). ${detail ?? ''}`.trim();
    }
    return `Erreur ${err.status}. ${detail ?? ''}`.trim();
  }
}
