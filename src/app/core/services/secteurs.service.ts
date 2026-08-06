import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { API } from '../api/endpoints';
import { Secteur } from '../../models/tour.model';

/**
 * Référentiel des quartiers (Secteur côté backend).
 *
 * Le SecteurController existait depuis le début mais aucun écran ne l'appelait :
 * la planification utilisait une liste de quartiers codée en dur.
 */
@Injectable({ providedIn: 'root' })
export class SecteursService {
  constructor(private http: HttpClient) {}

  list(): Observable<Secteur[]> {
    return this.http.get<Secteur[]>(API.secteurs.findAll).pipe(
      map(list => (list ?? []).filter(s => !!s?.nom_secteur))
    );
  }

  /** Noms des quartiers, dédoublonnés et triés — pour les listes déroulantes. */
  noms(): Observable<string[]> {
    return this.list().pipe(
      map(list => {
        const noms = list.map(s => s.nom_secteur.trim()).filter(n => !!n);
        return Array.from(new Set(noms)).sort((a, b) => a.localeCompare(b, 'fr'));
      })
    );
  }

  save(secteur: Secteur): Observable<Secteur> {
    if (secteur.id) {
      return this.http.put<Secteur>(API.secteurs.update(secteur.id), secteur);
    }
    return this.http.post<Secteur>(API.secteurs.save, secteur);
  }

  delete(id: string | number): Observable<void> {
    return this.http.delete<void>(API.secteurs.delete(id));
  }
}
