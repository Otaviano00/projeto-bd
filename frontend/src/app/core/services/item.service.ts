import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Item, Personagem, PersonagemItem, Sistema, SistemaItem } from '../models';

@Injectable({
  providedIn: 'root'
})
export class ItemService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api/itens';

  listar(): Observable<Item[]> {
    return this.http.get<Item[]>(this.baseUrl);
  }

  buscarPorId(idItem: number): Observable<Item> {
    return this.http.get<Item>(`${this.baseUrl}/${idItem}`);
  }

  criar(item: Item): Observable<Item> {
    return this.http.post<Item>(this.baseUrl, item);
  }

  atualizar(idItem: number, item: Item): Observable<Item> {
    return this.http.put<Item>(`${this.baseUrl}/${idItem}`, item);
  }

  remover(idItem: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${idItem}`);
  }

  buscarPersonagens(idItem: number): Observable<Personagem[]> {
    return this.http.get<Personagem[]>(`${this.baseUrl}/${idItem}/personagens`);
  }

  associarPersonagem(idItem: number, idPersonagem: number): Observable<PersonagemItem> {
    return this.http.post<PersonagemItem>(`${this.baseUrl}/${idItem}/personagens/${idPersonagem}`, null);
  }

  desassociarPersonagem(idItem: number, idPersonagem: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${idItem}/personagens/${idPersonagem}`);
  }

  buscarSistemas(idItem: number): Observable<Sistema[]> {
    return this.http.get<Sistema[]>(`${this.baseUrl}/${idItem}/sistemas`);
  }

  associarSistema(idItem: number, idSistema: number): Observable<SistemaItem> {
    return this.http.post<SistemaItem>(`${this.baseUrl}/${idItem}/sistemas/${idSistema}`, null);
  }

  desassociarSistema(idItem: number, idSistema: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${idItem}/sistemas/${idSistema}`);
  }
}
