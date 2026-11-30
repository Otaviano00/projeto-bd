import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

export type RecursoComImagem = 'personagens' | 'npcs' | 'monstros' | 'cenarios' | 'itens';
export type RecursoComFicha = 'personagens' | 'npcs' | 'monstros' | 'itens';

@Injectable({
  providedIn: 'root'
})
export class ArquivoService {
  private readonly http = inject(HttpClient);

  // ---- URLs para uso direto em <img src="..."> ou <iframe src="..."> / <a href="..."> ----

  getImagemUrl(tipo: RecursoComImagem, id: number): string {
    return `/api/${tipo}/${id}/imagem`;
  }

  getFichaUrl(tipo: RecursoComFicha, id: number, idSistema: number): string {
    return `/api/${tipo}/${id}/sistemas/${idSistema}/ficha`;
  }

  getFichaTemplateUrl(idSistema: number, numeroFicha: number): string {
    return `/api/sistemas/${idSistema}/fichas/${numeroFicha}/arquivo`;
  }

  // ---- Uploads Multipart (campo "arquivo") e Remoções ----

  salvarImagem(tipo: RecursoComImagem, id: number, arquivo: File): Observable<void> {
    const formData = new FormData();
    formData.append('arquivo', arquivo);
    return this.http.put<void>(`/api/${tipo}/${id}/imagem`, formData);
  }

  removerImagem(tipo: RecursoComImagem, id: number): Observable<void> {
    return this.http.delete<void>(`/api/${tipo}/${id}/imagem`);
  }

  salvarFicha(tipo: RecursoComFicha, id: number, idSistema: number, arquivo: File): Observable<void> {
    const formData = new FormData();
    formData.append('arquivo', arquivo);
    return this.http.put<void>(`/api/${tipo}/${id}/sistemas/${idSistema}/ficha`, formData);
  }

  removerFicha(tipo: RecursoComFicha, id: number, idSistema: number): Observable<void> {
    return this.http.delete<void>(`/api/${tipo}/${id}/sistemas/${idSistema}/ficha`);
  }

  salvarFichaTemplate(idSistema: number, numeroFicha: number, arquivo: File): Observable<void> {
    const formData = new FormData();
    formData.append('arquivo', arquivo);
    return this.http.put<void>(`/api/sistemas/${idSistema}/fichas/${numeroFicha}/arquivo`, formData);
  }
}
