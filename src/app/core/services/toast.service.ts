import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export type ToastType = 'success' | 'danger' | 'warning' | 'info';

export interface Toast {
  id: number;
  type: ToastType;
  message: string;
}

/**
 * File de notifications de l'application.
 *
 * Jusqu'ici aucun écran ne signalait ses erreurs : un 401 ou un 500 laissait
 * simplement la page vide, ce qui rendait les pannes indétectables.
 */
@Injectable({ providedIn: 'root' })
export class ToastService {
  private compteur = 0;
  private sujet = new BehaviorSubject<Toast[]>([]);

  /** Durée d'affichage par défaut, en millisecondes. */
  private static readonly DUREE = 4500;

  toasts$(): Observable<Toast[]> {
    return this.sujet.asObservable();
  }

  success(message: string) { this.push('success', message); }
  error(message: string)   { this.push('danger', message); }
  warning(message: string) { this.push('warning', message); }
  info(message: string)    { this.push('info', message); }

  dismiss(id: number) {
    this.sujet.next(this.sujet.value.filter(t => t.id !== id));
  }

  private push(type: ToastType, message: string) {
    const toast: Toast = { id: ++this.compteur, type, message };
    this.sujet.next([...this.sujet.value, toast]);
    setTimeout(() => this.dismiss(toast.id), ToastService.DUREE);
  }
}
