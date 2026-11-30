import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {
  Campanha,
  CampanhaCenario,
  CampanhaCompletaRequest,
  CampanhaNpc,
  Cenario,
  EncerramentoCampanha,
  NPC,
  StatusCampanhaNPC
} from '../models';

@Injectable({
  providedIn: 'root'
})
export class CampanhaService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api/campanhas';

  listar(): Observable<Campanha[]> {
    return this.http.get<Campanha[]>(this.baseUrl);
  }

  buscarPorId(idCampanha: number): Observable<Campanha> {
    return this.http.get<Campanha>(`${this.baseUrl}/${idCampanha}`);
  }

  criar(campanha: Campanha): Observable<Campanha> {
    return this.http.post<Campanha>(this.baseUrl, campanha);
  }

  criarCompleta(pedido: CampanhaCompletaRequest): Observable<Campanha> {
    return this.http.post<Campanha>(`${this.baseUrl}/completa`, pedido);
  }

  encerrar(idCampanha: number): Observable<EncerramentoCampanha> {
    return this.http.post<EncerramentoCampanha>(`${this.baseUrl}/${idCampanha}/encerrar`, {});
  }

  atualizar(idCampanha: number, campanha: Campanha): Observable<Campanha> {
    return this.http.put<Campanha>(`${this.baseUrl}/${idCampanha}`, campanha);
  }

  remover(idCampanha: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${idCampanha}`);
  }

  buscarNPCs(idCampanha: number): Observable<NPC[]> {
    return this.http.get<NPC[]>(`${this.baseUrl}/${idCampanha}/npcs`);
  }

  associarNPC(idCampanha: number, idNpc: number, status?: StatusCampanhaNPC): Observable<CampanhaNpc> {
    let params = new HttpParams();
    if (status) {
      params = params.set('status', status);
    }
    return this.http.post<CampanhaNpc>(`${this.baseUrl}/${idCampanha}/npcs/${idNpc}`, null, { params });
  }

  desassociarNPC(idCampanha: number, idNpc: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${idCampanha}/npcs/${idNpc}`);
  }

  buscarCenarios(idCampanha: number): Observable<Cenario[]> {
    return this.http.get<Cenario[]>(`${this.baseUrl}/${idCampanha}/cenarios`);
  }

  associarCenario(idCampanha: number, idCenario: number): Observable<CampanhaCenario> {
    return this.http.post<CampanhaCenario>(`${this.baseUrl}/${idCampanha}/cenarios/${idCenario}`, null);
  }

  desassociarCenario(idCampanha: number, idCenario: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${idCampanha}/cenarios/${idCenario}`);
  }
}
