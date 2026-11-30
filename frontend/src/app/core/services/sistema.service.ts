import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {
  Item,
  Monstro,
  NPC,
  Personagem,
  Sistema,
  SistemaItem,
  SistemaMonstro,
  SistemaNpc,
  SistemaPersonagem
} from '../models';

@Injectable({
  providedIn: 'root'
})
export class SistemaService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api/sistemas';

  listar(): Observable<Sistema[]> {
    return this.http.get<Sistema[]>(this.baseUrl);
  }

  buscarPorId(idSistema: number): Observable<Sistema> {
    return this.http.get<Sistema>(`${this.baseUrl}/${idSistema}`);
  }

  criar(sistema: Sistema): Observable<Sistema> {
    return this.http.post<Sistema>(this.baseUrl, sistema);
  }

  atualizar(idSistema: number, sistema: Sistema): Observable<Sistema> {
    return this.http.put<Sistema>(`${this.baseUrl}/${idSistema}`, sistema);
  }

  remover(idSistema: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${idSistema}`);
  }

  // Monstros vinculados ao Sistema
  buscarMonstros(idSistema: number): Observable<Monstro[]> {
    return this.http.get<Monstro[]>(`${this.baseUrl}/${idSistema}/monstros`);
  }

  associarMonstro(idSistema: number, idMonstro: number): Observable<SistemaMonstro> {
    return this.http.post<SistemaMonstro>(`${this.baseUrl}/${idSistema}/monstros/${idMonstro}`, null);
  }

  desassociarMonstro(idSistema: number, idMonstro: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${idSistema}/monstros/${idMonstro}`);
  }

  // Itens vinculados ao Sistema
  buscarItens(idSistema: number): Observable<Item[]> {
    return this.http.get<Item[]>(`${this.baseUrl}/${idSistema}/itens`);
  }

  associarItem(idSistema: number, idItem: number): Observable<SistemaItem> {
    return this.http.post<SistemaItem>(`${this.baseUrl}/${idSistema}/itens/${idItem}`, null);
  }

  desassociarItem(idSistema: number, idItem: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${idSistema}/itens/${idItem}`);
  }

  // Personagens vinculados ao Sistema
  buscarPersonagens(idSistema: number): Observable<Personagem[]> {
    return this.http.get<Personagem[]>(`${this.baseUrl}/${idSistema}/personagens`);
  }

  associarPersonagem(idSistema: number, idPersonagem: number): Observable<SistemaPersonagem> {
    return this.http.post<SistemaPersonagem>(`${this.baseUrl}/${idSistema}/personagens/${idPersonagem}`, null);
  }

  desassociarPersonagem(idSistema: number, idPersonagem: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${idSistema}/personagens/${idPersonagem}`);
  }

  // NPCs vinculados ao Sistema
  buscarNPCs(idSistema: number): Observable<NPC[]> {
    return this.http.get<NPC[]>(`${this.baseUrl}/${idSistema}/npcs`);
  }

  associarNPC(idSistema: number, idNpc: number): Observable<SistemaNpc> {
    return this.http.post<SistemaNpc>(`${this.baseUrl}/${idSistema}/npcs/${idNpc}`, null);
  }

  desassociarNPC(idSistema: number, idNpc: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${idSistema}/npcs/${idNpc}`);
  }
}
