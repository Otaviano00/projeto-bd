import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Campanha, CampanhaCenario, Cenario } from '../models';

@Injectable({
  providedIn: 'root'
})
export class CenarioService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api/cenarios';

  listar(): Observable<Cenario[]> {
    return this.http.get<Cenario[]>(this.baseUrl);
  }

  buscarPorId(idCenario: number): Observable<Cenario> {
    return this.http.get<Cenario>(`${this.baseUrl}/${idCenario}`);
  }

  criar(cenario: Cenario): Observable<Cenario> {
    return this.http.post<Cenario>(this.baseUrl, cenario);
  }

  atualizar(idCenario: number, cenario: Cenario): Observable<Cenario> {
    return this.http.put<Cenario>(`${this.baseUrl}/${idCenario}`, cenario);
  }

  remover(idCenario: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${idCenario}`);
  }

  buscarCampanhas(idCenario: number): Observable<Campanha[]> {
    return this.http.get<Campanha[]>(`${this.baseUrl}/${idCenario}/campanhas`);
  }

  associarCampanha(idCenario: number, idCampanha: number): Observable<CampanhaCenario> {
    return this.http.post<CampanhaCenario>(`${this.baseUrl}/${idCenario}/campanhas/${idCampanha}`, null);
  }

  desassociarCampanha(idCenario: number, idCampanha: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${idCenario}/campanhas/${idCampanha}`);
  }
}
