import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { FichasTemplate, TipoFicha } from '../models';

@Injectable({
  providedIn: 'root'
})
export class FichasTemplateService {
  private readonly http = inject(HttpClient);

  listarPorSistema(idSistema: number): Observable<FichasTemplate[]> {
    return this.http.get<FichasTemplate[]>(`/api/sistemas/${idSistema}/fichas`);
  }

  buscarPorId(idSistema: number, numeroFicha: number): Observable<FichasTemplate> {
    return this.http.get<FichasTemplate>(`/api/sistemas/${idSistema}/fichas/${numeroFicha}`);
  }

  criar(idSistema: number, tipo: TipoFicha, arquivo: File): Observable<FichasTemplate> {
    const formData = new FormData();
    formData.append('tipo', tipo);
    formData.append('arquivo', arquivo);

    return this.http.post<FichasTemplate>(`/api/sistemas/${idSistema}/fichas`, formData);
  }

  atualizar(idSistema: number, numeroFicha: number, ficha: FichasTemplate): Observable<FichasTemplate> {
    return this.http.put<FichasTemplate>(`/api/sistemas/${idSistema}/fichas/${numeroFicha}`, ficha);
  }

  remover(idSistema: number, numeroFicha: number): Observable<void> {
    return this.http.delete<void>(`/api/sistemas/${idSistema}/fichas/${numeroFicha}`);
  }
}
