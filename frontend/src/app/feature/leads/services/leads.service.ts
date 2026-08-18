import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { API_BASE } from '../../../core/api/api.config';
import {
  ApiResponse,
  CreateLeadRequest,
  Lead,
  ListLeadsQuery,
  UpdateLeadRequest,
} from '../../../core/models/lead';

@Injectable({ providedIn: 'root' })
export class LeadsService {
  constructor(private readonly http: HttpClient) {}

  list(query: ListLeadsQuery): Observable<ApiResponse<Lead[]>> {
    let params = new HttpParams();

    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params = params.set(key, String(value));
      }
    });

    return this.http.get<ApiResponse<Lead[]>>(`${API_BASE}/leads`, { params });
  }

  counts(): Observable<ApiResponse<Record<string, number>>> {
    return this.http.get<ApiResponse<Record<string, number>>>(`${API_BASE}/leads/counts`);
  }

  getById(id: string): Observable<ApiResponse<Lead>> {
    return this.http.get<ApiResponse<Lead>>(`${API_BASE}/leads/${id}`);
  }

  create(body: CreateLeadRequest): Observable<ApiResponse<Lead>> {
    return this.http.post<ApiResponse<Lead>>(`${API_BASE}/leads`, body);
  }

  update(id: string, body: UpdateLeadRequest): Observable<ApiResponse<Lead>> {
    return this.http.put<ApiResponse<Lead>>(`${API_BASE}/leads/${id}`, body);
  }

  patch(id: string, body: UpdateLeadRequest): Observable<ApiResponse<Lead>> {
    return this.http.patch<ApiResponse<Lead>>(`${API_BASE}/leads/${id}`, body);
  }

  createFromCrm(provider: string, payload: unknown): Observable<ApiResponse<unknown>> {
    return this.http.post<ApiResponse<unknown>>(`${API_BASE}/integrations/crm/${provider}/leads`, payload);
  }

  listFromCrm(provider: string, query: ListLeadsQuery = { page: 1, limit: 5 }): Observable<ApiResponse<unknown>> {
    let params = new HttpParams();

    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params = params.set(key, String(value));
      }
    });

    return this.http.get<ApiResponse<unknown>>(`${API_BASE}/integrations/crm/${provider}/leads`, { params });
  }
}
