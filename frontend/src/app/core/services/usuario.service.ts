import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Usuario } from '../models/usuario.model';

export const MARCADOR_PERFIL_LOCAL = 'rpg-local-profile';

@Injectable({
  providedIn: 'root'
})
export class UsuarioService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api/usuarios';

  listar(): Observable<Usuario[]> {
    return this.http.get<Usuario[]>(this.baseUrl);
  }

  entrar(email: string): Observable<Usuario> {
    return this.http.post<Usuario>(`${this.baseUrl}/login`, { email });
  }

  buscarPorId(idUsuario: number): Observable<Usuario> {
    return this.http.get<Usuario>(`${this.baseUrl}/${idUsuario}`);
  }

  criar(usuario: Usuario): Observable<Usuario> {
    return this.http.post<Usuario>(this.baseUrl, usuario);
  }

  atualizar(idUsuario: number, usuario: Usuario): Observable<Usuario> {
    return this.http.put<Usuario>(`${this.baseUrl}/${idUsuario}`, usuario);
  }

  remover(idUsuario: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${idUsuario}`);
  }
}
