import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {
  CampanhaParada,
  InventarioPersonagem,
  ItemRanking,
  MestreEJogador,
  PersonagemAssiduo,
  ResumoCampanha
} from '../models';

@Injectable({
  providedIn: 'root'
})
export class RelatorioService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api/relatorios';

  resumoDasCampanhas(): Observable<ResumoCampanha[]> {
    return this.http.get<ResumoCampanha[]>(`${this.baseUrl}/campanhas/resumo`);
  }

  campanhasParadas(dias?: number): Observable<CampanhaParada[]> {
    let params = new HttpParams();
    if (dias !== undefined && dias !== null) {
      params = params.set('dias', dias);
    }
    return this.http.get<CampanhaParada[]>(`${this.baseUrl}/campanhas/paradas`, { params });
  }

  personagensAssiduos(idCampanha: number): Observable<PersonagemAssiduo[]> {
    return this.http.get<PersonagemAssiduo[]>(`${this.baseUrl}/campanhas/${idCampanha}/personagens-assiduos`);
  }

  inventario(idUsuario: number): Observable<InventarioPersonagem[]> {
    return this.http.get<InventarioPersonagem[]>(`${this.baseUrl}/usuarios/${idUsuario}/inventario`);
  }

  mestresEJogadores(): Observable<MestreEJogador[]> {
    return this.http.get<MestreEJogador[]>(`${this.baseUrl}/usuarios/mestres-e-jogadores`);
  }

  itensMaisPossuidos(limite?: number): Observable<ItemRanking[]> {
    let params = new HttpParams();
    if (limite !== undefined && limite !== null) {
      params = params.set('limite', limite);
    }
    return this.http.get<ItemRanking[]>(`${this.baseUrl}/itens/ranking`, { params });
  }
}
