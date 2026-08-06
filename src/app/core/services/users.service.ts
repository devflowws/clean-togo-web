import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { API } from '../api/endpoints';
import { User, RegisterRequest } from '../../models/user.model';

@Injectable({ providedIn: 'root' })
export class UsersService {
  constructor(private http: HttpClient) {}

  /** Nom complet lisible, avec repli sur le username puis l'email. */
  private avecNomComplet = (u: User): User => ({
    ...u,
    fullName:
      `${u.prenom ?? ''} ${u.nom ?? ''}`.trim() || u.username || u.email || '—',
  });

  // ── CLIENTS ───────────────────────────────────────────────────
  listClients(): Observable<User[]> {
    return this.http.get<User[]>(API.clients.findAll).pipe(
      map(list => (list ?? []).map(this.avecNomComplet))
    );
  }

  getClient(id: string | number): Observable<User> {
    return this.http.get<User>(API.clients.findById(id)).pipe(map(this.avecNomComplet));
  }

  updateClient(id: string | number, data: Partial<User>): Observable<User> {
    return this.http.put<User>(API.clients.update(id), data);
  }

  deleteClient(id: string | number): Observable<void> {
    return this.http.delete<void>(API.clients.delete(id));
  }

  /**
   * Création ou mise à jour d'un client.
   * Remplace l'ancien `throw new Error('Method not implemented.')` qui faisait
   * échouer le bouton « Enregistrer » de la modale.
   */
  saveClient(client: User): Observable<User> {
    if (client.id) {
      return this.updateClient(client.id, client);
    }
    return this.createUser(this.versRegisterRequest(client, 'CLIENT'));
  }

  // ── CHAUFFEURS ────────────────────────────────────────────────
  listDrivers(): Observable<User[]> {
    return this.http.get<User[]>(API.chauffeurs.findAll).pipe(
      map(list => (list ?? []).map(this.avecNomComplet))
    );
  }

  getDriver(id: string | number): Observable<User> {
    return this.http.get<User>(API.chauffeurs.findById(id)).pipe(map(this.avecNomComplet));
  }

  updateDriver(id: string | number, data: Partial<User>): Observable<User> {
    return this.http.put<User>(API.chauffeurs.update(id), data);
  }

  deleteDriver(id: string | number): Observable<void> {
    return this.http.delete<void>(API.chauffeurs.delete(id));
  }

  /** Création ou mise à jour d'un chauffeur. */
  saveDriver(driver: User): Observable<User> {
    if (driver.id) {
      return this.updateDriver(driver.id, driver);
    }
    return this.createUser(this.versRegisterRequest(driver, 'CHAUFFEUR'));
  }

  // ── CRÉATION via /api/auth/register ───────────────────────────
  createUser(req: RegisterRequest): Observable<any> {
    return this.http.post<any>(API.auth.register, req);
  }

  private versRegisterRequest(u: User, role: 'CLIENT' | 'CHAUFFEUR'): RegisterRequest {
    return {
      nom:      u.nom,
      prenom:   u.prenom,
      email:    u.email,
      username: u.username || `${u.prenom ?? ''} ${u.nom ?? ''}`.trim(),
      phone:    u.phone,
      quartier: u.quartier ?? '',
      password: u.password ?? '',
      role,
      statut:   u.statut ?? true,
      permis:   u.permis,
    };
  }

  // ── UTILISATEURS (tous) ───────────────────────────────────────
  listAll(): Observable<User[]> {
    return this.http.get<User[]>(API.utilisateurs.findAll).pipe(
      map(list => (list ?? []).map(this.avecNomComplet))
    );
  }

  updateUtilisateur(id: string | number, data: Partial<User>): Observable<User> {
    return this.http.put<User>(API.utilisateurs.update(id), data);
  }

  deleteUtilisateur(id: string | number): Observable<void> {
    return this.http.delete<void>(API.utilisateurs.delete(id));
  }
}
