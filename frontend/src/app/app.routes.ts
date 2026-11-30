import { Routes } from '@angular/router';
import { acessoGuard, usuarioGuard } from './core/guards/usuario.guard';
import { AppShellComponent } from './shell/app-shell.component';

export const routes: Routes = [
  {
    path: 'acesso',
    canActivate: [acessoGuard],
    loadComponent: () =>
      import('./features/acesso/acesso.component').then((m) => m.AcessoComponent)
  },
  {
    path: '',
    component: AppShellComponent,
    canActivate: [usuarioGuard],
    children: [
      { path: '', redirectTo: 'campanhas', pathMatch: 'full' },
      {
        path: 'campanhas',
        loadComponent: () =>
          import('./features/campanhas/campanha-list/campanha-list.component').then(
            (m) => m.CampanhaListComponent
          )
      },
      {
        path: 'campanhas/nova',
        loadComponent: () =>
          import('./features/campanhas/campanha-form/campanha-form.component').then(
            (m) => m.CampanhaFormComponent
          )
      },
      {
        path: 'campanhas/:id/editar',
        loadComponent: () =>
          import('./features/campanhas/campanha-form/campanha-form.component').then(
            (m) => m.CampanhaFormComponent
          )
      },
      {
        path: 'campanhas/:id',
        loadComponent: () =>
          import('./features/campanhas/campanha-detail/campanha-detail.component').then(
            (m) => m.CampanhaDetailComponent
          )
      },
      {
        path: 'personagens',
        loadComponent: () =>
          import('./features/personagens/personagem-list/personagem-list.component').then(
            (m) => m.PersonagemListComponent
          )
      },
      {
        path: 'personagens/novo',
        loadComponent: () =>
          import('./features/personagens/personagem-form/personagem-form.component').then(
            (m) => m.PersonagemFormComponent
          )
      },
      {
        path: 'personagens/:id/editar',
        loadComponent: () =>
          import('./features/personagens/personagem-form/personagem-form.component').then(
            (m) => m.PersonagemFormComponent
          )
      },
      {
        path: 'personagens/:id',
        loadComponent: () =>
          import('./features/personagens/personagem-detail/personagem-detail.component').then(
            (m) => m.PersonagemDetailComponent
          )
      },
      {
        path: 'compendio',
        loadComponent: () =>
          import('./features/compendio/compendio-hub/compendio-hub.component').then(
            (m) => m.CompendioHubComponent
          )
      },
      {
        path: 'anotacoes',
        loadComponent: () =>
          import('./features/anotacoes/anotacao-list/anotacao-list.component').then(
            (m) => m.AnotacaoListComponent
          )
      },
      {
        path: 'perfil',
        loadComponent: () =>
          import('./features/perfil/perfil.component').then((m) => m.PerfilComponent)
      },
      {
        path: 'relatorios',
        loadComponent: () =>
          import('./features/relatorios/relatorios.component').then((m) => m.RelatoriosComponent)
      },
      { path: '**', redirectTo: 'campanhas' }
    ]
  }
];
