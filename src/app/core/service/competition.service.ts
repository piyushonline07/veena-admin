import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface Competition {
  id: string;
  title: string;
  description?: string;
  prize?: string;
  prizeValue?: number;
  startDate: string;
  endDate: string;
  bannerImageUrl?: string;
  prizeImageUrl?: string;
  isActive: boolean;
  status: string; // UPCOMING | ONGOING | ENDED
  daysRemaining: number;
  createdAt: string;
  updatedAt: string;
}

@Injectable({ providedIn: 'root' })
export class CompetitionService {
  private apiUrl = `${environment.apiBaseUrl}/api/admin/competitions`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<Competition[]> {
    return this.http.get<Competition[]>(this.apiUrl);
  }

  create(formData: FormData): Observable<Competition> {
    return this.http.post<Competition>(this.apiUrl, formData);
  }

  update(id: string, formData: FormData): Observable<Competition> {
    return this.http.put<Competition>(`${this.apiUrl}/${id}`, formData);
  }

  toggleActive(id: string): Observable<Competition> {
    return this.http.post<Competition>(`${this.apiUrl}/${id}/toggle`, {});
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
