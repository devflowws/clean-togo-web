import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { API } from '../api/endpoints';
import {
  Tour,
  TourPayload,
  StatutCourse,
  STATUT_VERS_LIBELLE,
} from '../../models/tour.model';

@Injectable({ providedIn: 'root' })
export class ToursService {
  constructor(private http: HttpClient) {}

  /**
   * Ajoute le libellé français du statut. Le reste (dateISO, quartier,
   * chauffeurId) est désormais calculé côté backend par CourseResponse.
   */
  private normaliser = (t: Tour): Tour => ({
    ...t,
    status: t.statut ? STATUT_VERS_LIBELLE[t.statut] : 'Planifiée',
  });

  // GET /courses/findAll
  list(): Observable<Tour[]> {
    return this.http.get<Tour[]>(API.courses.findAll).pipe(
      map(list => (list ?? []).map(this.normaliser))
    );
  }

  // GET /courses/semaine?debut=...&fin=...
  semaine(debutISO: string, finISO: string): Observable<Tour[]> {
    return this.http.get<Tour[]>(API.courses.semaine(debutISO, finISO)).pipe(
      map(list => (list ?? []).map(this.normaliser))
    );
  }

  // GET /courses/findById/{id}
  getById(id: string | number): Observable<Tour> {
    return this.http.get<Tour>(API.courses.findById(id)).pipe(map(this.normaliser));
  }

  /**
   * POST /courses/save ou PUT /courses/update/{id}.
   * Le payload suit CourseRequest : les quartiers partent sous forme de noms,
   * le backend les résout vers le référentiel Secteur.
   */
  save(payload: TourPayload, id?: string | number | null): Observable<Tour> {
    const requete = id
      ? this.http.put<Tour>(API.courses.update(id), payload)
      : this.http.post<Tour>(API.courses.save, payload);
    return requete.pipe(map(this.normaliser));
  }

  /** PUT /courses/{id}/chauffeur — affectation sans toucher au reste. */
  affecterChauffeur(id: string | number, chauffeurId: number | null): Observable<Tour> {
    return this.http
      .put<Tour>(API.courses.affecterChauffeur(id), { chauffeurId })
      .pipe(map(this.normaliser));
  }

  /** PUT /courses/{id}/statut — démarrage / clôture d'une tournée. */
  changerStatut(id: string | number, statut: StatutCourse): Observable<Tour> {
    return this.http
      .put<Tour>(API.courses.changerStatut(id), { statut })
      .pipe(map(this.normaliser));
  }

  // DELETE /courses/delete/{id}
  delete(id: string | number): Observable<void> {
    return this.http.delete<void>(API.courses.delete(id));
  }
}
