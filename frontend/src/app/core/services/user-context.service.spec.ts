import { HttpErrorResponse, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { UserContextService } from './user-context.service';

describe('UserContextService', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('restores and refreshes a persisted public profile', () => {
    localStorage.setItem('rpg_active_user', JSON.stringify({
      idUsuario: 7,
      nome: 'Nome antigo',
      email: 'antigo@exemplo.com',
      dataNascimento: '1990-01-01',
      hashSenha: 'nao-deveria-persistir'
    }));

    const service = TestBed.inject(UserContextService);
    const refreshed = {
      idUsuario: 7,
      nome: 'Nome atualizado',
      email: 'novo@exemplo.com',
      dataNascimento: '1990-01-01'
    };

    http.expectOne('/api/usuarios/7').flush(refreshed);

    expect(service.currentUser()).toEqual(refreshed);
    expect(localStorage.getItem('rpg_active_user')).not.toContain('hashSenha');
  });

  it('clears a persisted user that no longer exists', () => {
    localStorage.setItem('rpg_active_user', JSON.stringify({
      idUsuario: 999,
      nome: 'Removido',
      email: 'removido@exemplo.com',
      dataNascimento: '1990-01-01'
    }));

    const service = TestBed.inject(UserContextService);
    http.expectOne('/api/usuarios/999').flush(
      'not found',
      new HttpErrorResponse({ status: 404, statusText: 'Not Found' })
    );

    expect(service.isAuthenticated()).toBeFalse();
    expect(localStorage.getItem('rpg_active_user')).toBeNull();
  });

  it('keeps a local session usable if the API is temporarily unavailable', () => {
    const persisted = {
      idUsuario: 3,
      nome: 'Participante',
      email: 'participante@exemplo.com',
      dataNascimento: '2000-05-10'
    };
    localStorage.setItem('rpg_active_user', JSON.stringify(persisted));

    const service = TestBed.inject(UserContextService);
    http.expectOne('/api/usuarios/3').flush(
      'offline',
      new HttpErrorResponse({ status: 0, statusText: 'Offline' })
    );

    expect(service.currentUser()).toEqual(persisted);
  });

  it('does not persist implementation-only password data', () => {
    const service = TestBed.inject(UserContextService);

    service.selecionarUsuario({
      idUsuario: 4,
      nome: 'Novo',
      email: 'novo@exemplo.com',
      dataNascimento: '1995-03-20',
      hashSenha: 'valor-tecnico'
    });

    expect(service.currentUser()?.hashSenha).toBeUndefined();
    expect(localStorage.getItem('rpg_active_user')).not.toContain('hashSenha');
  });
});
