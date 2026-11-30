import { HttpErrorResponse } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { Usuario } from '../models/usuario.model';
import { UsuarioService } from './usuario.service';

const STORAGE_KEY = 'rpg_active_user';

@Injectable({
  providedIn: 'root'
})
export class UserContextService {
  private readonly usuarioService = inject(UsuarioService);
  private readonly _currentUser = signal<Usuario | null>(this.carregarUsuarioSalvo());

  readonly currentUser = this._currentUser.asReadonly();
  readonly isAuthenticated = computed(() => !!this._currentUser());
  readonly currentUserId = computed(() => this._currentUser()?.idUsuario ?? null);
  readonly currentUserName = computed(() => this._currentUser()?.nome ?? 'Nenhum usuário selecionado');

  constructor() {
    this.validarUsuarioSalvo();
  }

  selecionarUsuario(usuario: Usuario): void {
    const usuarioPublico = this.somenteDadosPublicos(usuario);
    this._currentUser.set(usuarioPublico);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(usuarioPublico));
    } catch (e) {
      console.warn('Não foi possível persistir o usuário no localStorage:', e);
    }
  }

  limparUsuario(): void {
    this._currentUser.set(null);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) {
      console.warn('Não foi possível remover o usuário do localStorage:', e);
    }
  }

  private validarUsuarioSalvo(): void {
    const idUsuario = this.currentUserId();
    if (!idUsuario) {
      return;
    }

    this.usuarioService.buscarPorId(idUsuario).subscribe({
      next: (usuario) => this.selecionarUsuario(usuario),
      error: (erro: HttpErrorResponse) => {
        if (erro.status === 404) {
          this.limparUsuario();
        }
      }
    });
  }

  private carregarUsuarioSalvo(): Usuario | null {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (!data) {
        return null;
      }

      const usuario = JSON.parse(data) as Usuario;
      return usuario.idUsuario ? this.somenteDadosPublicos(usuario) : null;
    } catch (e) {
      console.warn('Erro ao carregar usuário ativo do localStorage:', e);
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {
        // The in-memory fallback remains usable when localStorage is unavailable.
      }
      return null;
    }
  }

  private somenteDadosPublicos(usuario: Usuario): Usuario {
    return {
      idUsuario: usuario.idUsuario,
      nome: usuario.nome,
      email: usuario.email,
      dataNascimento: usuario.dataNascimento,
      createdAt: usuario.createdAt
    };
  }
}
