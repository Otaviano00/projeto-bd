import { Component, effect, inject } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { UserContextService } from '../core';
import { NavbarComponent } from '../shared/components/navbar/navbar.component';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent],
  template: `
    <app-navbar></app-navbar>
    <main class="main-container">
      <router-outlet></router-outlet>
    </main>
  `,
  styles: [`
    .main-container {
      min-height: calc(100vh - 64px);
      background: #fbf9f6;
      box-sizing: border-box;
    }
  `]
})
export class AppShellComponent {
  private readonly router = inject(Router);
  private readonly userContext = inject(UserContextService);

  constructor() {
    effect(() => {
      if (!this.userContext.isAuthenticated()) {
        void this.router.navigate(['/acesso']);
      }
    });
  }
}
