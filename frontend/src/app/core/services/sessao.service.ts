import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Personagem, PersonagemSessao, RenumeracaoSessoes, Sessao } from '../models';

@Injectable({
  providedIn: 'root'
})
export class SessaoService {
  private readonly http = inject(HttpClient);

  listarPorCampanha(idCampanha: number): Observable<Sessao[]> {
    return this.http.get<Sessao[]>(`/api/campanhas/${idCampanha}/sessoes`);
  }

  buscarPorId(idCampanha: number, numeroSessao: number): Observable<Sessao> {
    return this.http.get<Sessao>(`/api/campanhas/${idCampanha}/sessoes/${numeroSessao}`);
  }

  criar(idCampanha: number, sessao: Sessao): Observable<Sessao> {
    return this.http.post<Sessao>(`/api/campanhas/${idCampanha}/sessoes`, sessao);
  }

  atualizar(idCampanha: number, numeroSessao: number, sessao: Sessao): Observable<Sessao> {
    return this.http.put<Sessao>(`/api/campanhas/${idCampanha}/sessoes/${numeroSessao}`, sessao);
  }

  remover(idCampanha: number, numeroSessao: number): Observable<void> {
    return this.http.delete<void>(`/api/campanhas/${idCampanha}/sessoes/${numeroSessao}`);
  }

  renumerar(idCampanha: number): Observable<RenumeracaoSessoes> {
    return this.http.post<RenumeracaoSessoes>(`/api/campanhas/${idCampanha}/sessoes/renumerar`, {});
  }

  buscarPersonagens(idCampanha: number, numeroSessao: number): Observable<Personagem[]> {
    return this.http.get<Personagem[]>(`/api/campanhas/${idCampanha}/sessoes/${numeroSessao}/personagens`);
  }

  associarPersonagem(idCampanha: number, numeroSessao: number, idPersonagem: number): Observable<PersonagemSessao> {
    return this.http.post<PersonagemSessao>(
      `/api/campanhas/${idCampanha}/sessoes/${numeroSessao}/personagens/${idPersonagem}`,
      null
    );
  }

  desassociarPersonagem(idCampanha: number, numeroSessao: number, idPersonagem: number): Observable<void> {
    return this.http.delete<void>(
      `/api/campanhas/${idCampanha}/sessoes/${numeroSessao}/personagens/${idPersonagem}`
    );
  }
}
