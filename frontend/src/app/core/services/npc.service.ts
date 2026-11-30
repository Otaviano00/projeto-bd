import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Campanha, CampanhaNpc, NPC, Sistema, SistemaNpc } from '../models';

@Injectable({
  providedIn: 'root'
})
export class NpcService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api/npcs';

  listar(): Observable<NPC[]> {
    return this.http.get<NPC[]>(this.baseUrl);
  }

  buscarPorId(idNpc: number): Observable<NPC> {
    return this.http.get<NPC>(`${this.baseUrl}/${idNpc}`);
  }

  criar(npc: NPC): Observable<NPC> {
    return this.http.post<NPC>(this.baseUrl, npc);
  }

  atualizar(idNpc: number, npc: NPC): Observable<NPC> {
    return this.http.put<NPC>(`${this.baseUrl}/${idNpc}`, npc);
  }

  remover(idNpc: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${idNpc}`);
  }

  buscarCampanhas(idNpc: number): Observable<Campanha[]> {
    return this.http.get<Campanha[]>(`${this.baseUrl}/${idNpc}/campanhas`);
  }

  associarCampanha(idNpc: number, idCampanha: number): Observable<CampanhaNpc> {
    return this.http.post<CampanhaNpc>(`${this.baseUrl}/${idNpc}/campanhas/${idCampanha}`, null);
  }

  desassociarCampanha(idNpc: number, idCampanha: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${idNpc}/campanhas/${idCampanha}`);
  }

  buscarSistemas(idNpc: number): Observable<Sistema[]> {
    return this.http.get<Sistema[]>(`${this.baseUrl}/${idNpc}/sistemas`);
  }

  associarSistema(idNpc: number, idSistema: number): Observable<SistemaNpc> {
    return this.http.post<SistemaNpc>(`${this.baseUrl}/${idNpc}/sistemas/${idSistema}`, null);
  }

  desassociarSistema(idNpc: number, idSistema: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${idNpc}/sistemas/${idSistema}`);
  }
}
