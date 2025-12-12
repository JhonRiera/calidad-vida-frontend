// api.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';

export interface ComunidadData {
  ccaa: string;
  year: number;
  salary: number;
  costs: number;
  avg_temp: number;
}

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  private apiUrl = 'http://localhost:8000/api';

  constructor(private http: HttpClient) {}

  getCCAA(params?: any): Observable<ComunidadData[]> {
    let httpParams = new HttpParams();

    if (params) {
      Object.keys(params).forEach((key) => {
        if (params[key] !== null && params[key] !== undefined) {
          httpParams = httpParams.append(key, params[key]);
        }
      });
    }

    return this.http
      .get<ComunidadData[]>(`${this.apiUrl}/ccaa`, { params: httpParams })
      .pipe(map((data) => (Array.isArray(data) ? data : [])));
  }

  getCCAADetail(ccaa: string, year?: number): Observable<ComunidadData> {
    let params = new HttpParams();
    if (year) params = params.append('year', year.toString());

    return this.http.get<ComunidadData>(`${this.apiUrl}/ccaa/${ccaa}`, {
      params,
    });
  }

  getWeather(params?: any): Observable<any> {
    let httpParams = new HttpParams();

    if (params) {
      Object.keys(params).forEach((key) => {
        if (params[key] !== null && params[key] !== undefined) {
          httpParams = httpParams.append(key, params[key]);
        }
      });
    }

    return this.http.get<any>(`${this.apiUrl}/weather`, { params: httpParams });
  }

  getMonthlyTemperatures(params?: any): Observable<any> {
    let httpParams = new HttpParams();

    if (params) {
      Object.keys(params).forEach((key) => {
        if (params[key] !== null && params[key] !== undefined) {
          httpParams = httpParams.append(key, params[key]);
        }
      });
    }

    return this.http.get<any>(`${this.apiUrl}/temperatures/monthly`, {
      params: httpParams,
    });
  }
}
