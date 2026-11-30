import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Item, Personagem, PersonagemItem, Sessao, Sistema, SistemaPersonagem } from '../models';

@Injectable({
  providedIn: 'root'
})
export class PersonagemService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api/personagens';

  listar(): Observable<Personagem[]> {
    return this.http.get<Personagem[]>(this.baseUrl);
  }

  buscarPorId(idPersonagem: number): Observable<Personagem> {
    return this.http.get<Personagem>(`${this.baseUrl}/${idPersonagem}`);
  }

  criar(personagem: Personagem): Observable<Personagem> {
    return this.http.post<Personagem>(this.baseUrl, personagem);
  }

  atualizar(idPersonagem: number, personagem: Personagem): Observable<Personagem> {
    return this.http.put<Personagem>(`${this.baseUrl}/${idPersonagem}`, personagem);
  }

  remover(idPersonagem: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${idPersonagem}`);
  }

  buscarItens(idPersonagem: number): Observable<Item[]> {
    return this.http.get<Item[]>(`${this.baseUrl}/${idPersonagem}/itens`);
  }

  associarItem(idPersonagem: number, idItem: number, quantidade?: number): Observable<PersonagemItem> {
    let params = new HttpParams();
    if (quantidade !== undefined && quantidade !== null) {
      params = params.set('quantidade', quantidade);
    }
    return this.http.post<PersonagemItem>(`${this.baseUrl}/${idPersonagem}/itens/${idItem}`, null, { params });
  }

  desassociarItem(idPersonagem: number, idItem: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${idPersonagem}/itens/${idItem}`);
  }

  transferirItem(
    idOrigem: number,
    idDestino: number,
    idItem: number,
    quantidade: number
  ): Observable<PersonagemItem> {
    const params = new HttpParams()
      .set('para', idDestino)
      .set('quantidade', quantidade);

    return this.http.post<PersonagemItem>(
      `${this.baseUrl}/${idOrigem}/itens/${idItem}/transferir`,
      null,
      { params }
    );
  }

  buscarSistemas(idPersonagem: number): Observable<Sistema[]> {
    return this.http.get<Sistema[]>(`${this.baseUrl}/${idPersonagem}/sistemas`);
  }

  associarSistema(idPersonagem: number, idSistema: number): Observable<SistemaPersonagem> {
    return this.http.post<SistemaPersonagem>(`${this.baseUrl}/${idPersonagem}/sistemas/${idSistema}`, null);
  }

  desassociarSistema(idPersonagem: number, idSistema: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${idPersonagem}/sistemas/${idSistema}`);
  }

  buscarSessoes(idPersonagem: number): Observable<Sessao[]> {
    return this.http.get<Sessao[]>(`${this.baseUrl}/${idPersonagem}/sessoes`);
  }
}
