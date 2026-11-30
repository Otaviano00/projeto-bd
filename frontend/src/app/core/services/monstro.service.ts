import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Monstro, Sistema, SistemaMonstro } from '../models';

@Injectable({
  providedIn: 'root'
})
export class MonstroService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api/monstros';

  listar(): Observable<Monstro[]> {
    return this.http.get<Monstro[]>(this.baseUrl);
  }

  buscarPorId(idMonstro: number): Observable<Monstro> {
    return this.http.get<Monstro>(`${this.baseUrl}/${idMonstro}`);
  }

  criar(monstro: Monstro): Observable<Monstro> {
    return this.http.post<Monstro>(this.baseUrl, monstro);
  }

  atualizar(idMonstro: number, monstro: Monstro): Observable<Monstro> {
    return this.http.put<Monstro>(`${this.baseUrl}/${idMonstro}`, monstro);
  }

  remover(idMonstro: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${idMonstro}`);
  }

  buscarSistemas(idMonstro: number): Observable<Sistema[]> {
    return this.http.get<Sistema[]>(`${this.baseUrl}/${idMonstro}/sistemas`);
  }

  associarSistema(idMonstro: number, idSistema: number): Observable<SistemaMonstro> {
    return this.http.post<SistemaMonstro>(`${this.baseUrl}/${idMonstro}/sistemas/${idSistema}`, null);
  }

  desassociarSistema(idMonstro: number, idSistema: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${idMonstro}/sistemas/${idSistema}`);
  }
}
