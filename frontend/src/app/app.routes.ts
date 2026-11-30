import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'campanhas',
    pathMatch: 'full'
  },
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
    path: '**',
    redirectTo: 'campanhas'
  }
];
