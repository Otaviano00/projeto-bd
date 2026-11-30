import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatTooltipModule } from '@angular/material/tooltip';
import { UserContextService, UsuarioService, Usuario } from '../../../core';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatSelectModule,
    MatFormFieldModule,
    MatTooltipModule
  ],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.scss'
})
export class NavbarComponent implements OnInit {
  readonly userContext = inject(UserContextService);
  private readonly usuarioService = inject(UsuarioService);

  usuarios: Usuario[] = [];

  ngOnInit(): void {
    this.carregarUsuarios();
  }

  carregarUsuarios(): void {
    this.usuarioService.listar().subscribe({
      next: (lista) => {
        this.usuarios = lista;
        // Se nenhum usuário estiver selecionado e a lista não for vazia, seleciona o primeiro
        if (!this.userContext.isAuthenticated() && lista.length > 0) {
          this.userContext.selecionarUsuario(lista[0]);
        }
      },
      error: (err) => console.error('Erro ao listar usuários para o seletor:', err)
    });
  }

  trocarUsuario(idUsuario: number): void {
    const usuario = this.usuarios.find(u => u.idUsuario === idUsuario);
    if (usuario) {
      this.userContext.selecionarUsuario(usuario);
    }
  }
}
