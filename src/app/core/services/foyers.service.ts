import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { API } from '../api/endpoints';
import { Foyer, FoyerPayload } from '../../models/foyer.model';

/** Points de collecte geolocalises. */
@Injectable({ providedIn: 'root' })
export class FoyersService {
  constructor(private readonly http: HttpClient) {}

  list(): Observable<Foyer[]> {
    return this.http.get<Foyer[]>(API.foyers.findAll).pipe(map(l => l ?? []));
  }

  parSecteur(secteurId: number): Observable<Foyer[]> {
    return this.http.get<Foyer[]>(API.foyers.parSecteur(secteurId)).pipe(map(l => l ?? []));
  }

  parClient(clientId: number): Observable<Foyer[]> {
    return this.http.get<Foyer[]>(API.foyers.parClient(clientId)).pipe(map(l => l ?? []));
  }

  /** Foyers dans un rayon donne, tries du plus proche au plus loin. */
  aProximite(latitude: number, longitude: number, rayonMetres = 150): Observable<Foyer[]> {
    return this.http
      .get<Foyer[]>(API.foyers.proximite(latitude, longitude, rayonMetres))
      .pipe(map(l => l ?? []));
  }

  parCode(code: string): Observable<Foyer[]> {
    return this.http.get<Foyer[]>(API.foyers.parCode(code)).pipe(map(l => l ?? []));
  }

  save(payload: FoyerPayload, id?: number | null): Observable<Foyer> {
    return id
      ? this.http.put<Foyer>(API.foyers.update(id), payload)
      : this.http.post<Foyer>(API.foyers.save, payload);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(API.foyers.delete(id));
  }
}
