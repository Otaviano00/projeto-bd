import { computed, Injectable, signal } from '@angular/core';
import { Usuario } from '../models/usuario.model';

const STORAGE_KEY = 'rpg_active_user';

@Injectable({
  providedIn: 'root'
})
export class UserContextService {
  private readonly _currentUser = signal<Usuario | null>(this.carregarUsuarioSalvo());

  readonly currentUser = this._currentUser.asReadonly();
  readonly isAuthenticated = computed(() => !!this._currentUser());
  readonly currentUserId = computed(() => this._currentUser()?.idUsuario ?? null);
  readonly currentUserName = computed(() => this._currentUser()?.nome ?? 'Nenhum usuário selecionado');

  selecionarUsuario(usuario: Usuario): void {
    this._currentUser.set(usuario);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(usuario));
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

  private carregarUsuarioSalvo(): Usuario | null {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      return data ? (JSON.parse(data) as Usuario) : null;
    } catch (e) {
      console.warn('Erro ao carregar usuário ativo do localStorage:', e);
      return null;
    }
  }
}
