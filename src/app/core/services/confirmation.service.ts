import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, Subject } from 'rxjs';
import { IconName } from '../../shared/icon/icon.component';

export type TonConfirmation = 'danger' | 'avertissement' | 'primaire';

export interface DemandeConfirmation {
  titre: string;
  message: string;
  /** Element concerne, mis en avant dans le dialogue. */
  cible?: string;
  detail?: string;
  libelleValider?: string;
  libelleAnnuler?: string;
  ton?: TonConfirmation;
  icone?: IconName;
}

interface DemandeEnCours extends DemandeConfirmation {
  reponse: Subject<boolean>;
}

/**
 * Remplace la fonction native `confirm()`.
 *
 * Celle-ci bloque le fil d'execution, ne se met pas en forme et affiche le
 * nom de domaine du site : sur un ecran de gestion, c'est la rupture la
 * plus visible entre l'interface et le navigateur.
 */
@Injectable({ providedIn: 'root' })
export class ConfirmationService {
  private readonly demande$ = new BehaviorSubject<DemandeEnCours | null>(null);

  demandeCourante(): Observable<DemandeEnCours | null> {
    return this.demande$.asObservable();
  }

  /** Ouvre le dialogue et emet true si l'utilisateur valide. */
  demander(demande: DemandeConfirmation): Observable<boolean> {
    const reponse = new Subject<boolean>();
    this.demande$.next({ ...demande, reponse });
    return reponse.asObservable();
  }

  /** Raccourci pour une suppression, le cas de loin le plus frequent. */
  supprimer(cible: string, detail?: string): Observable<boolean> {
    return this.demander({
      titre: 'Confirmer la suppression',
      message: 'Cette action est definitive et ne peut pas etre annulee.',
      cible,
      detail,
      libelleValider: 'Supprimer',
      ton: 'danger',
      icone: 'supprimer',
    });
  }

  repondre(valide: boolean) {
    const courante = this.demande$.value;
    if (!courante) return;

    courante.reponse.next(valide);
    courante.reponse.complete();
    this.demande$.next(null);
  }
}
