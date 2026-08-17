import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API } from '../api/endpoints';
import { PassageValidation } from '../../models/passage-validation.model';

@Injectable({ providedIn: 'root' })
export class PassagesService {
  constructor(private readonly http: HttpClient) {}

  list(): Observable<PassageValidation[]> {
    return this.http.get<PassageValidation[]>(API.passages.findAll);
  }
}
