import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Anotacao } from '../models';

@Injectable({
  providedIn: 'root'
})
export class AnotacaoService {
  private readonly http = inject(HttpClient);

  listarPorUsuario(idUsuario: number): Observable<Anotacao[]> {
    return this.http.get<Anotacao[]>(`/api/usuarios/${idUsuario}/anotacoes`);
  }

  buscarPorId(idUsuario: number, numeroAnotacao: number): Observable<Anotacao> {
    return this.http.get<Anotacao>(`/api/usuarios/${idUsuario}/anotacoes/${numeroAnotacao}`);
  }

  criar(idUsuario: number, anotacao: Anotacao): Observable<Anotacao> {
    return this.http.post<Anotacao>(`/api/usuarios/${idUsuario}/anotacoes`, anotacao);
  }

  atualizar(idUsuario: number, numeroAnotacao: number, anotacao: Anotacao): Observable<Anotacao> {
    return this.http.put<Anotacao>(`/api/usuarios/${idUsuario}/anotacoes/${numeroAnotacao}`, anotacao);
  }

  remover(idUsuario: number, numeroAnotacao: number): Observable<void> {
    return this.http.delete<void>(`/api/usuarios/${idUsuario}/anotacoes/${numeroAnotacao}`);
  }
}
