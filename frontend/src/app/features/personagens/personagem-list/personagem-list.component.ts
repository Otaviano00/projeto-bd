import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';

import {
  ArquivoService,
  Personagem,
  PersonagemService,
  StatusPersonagem,
  UserContextService,
  Usuario,
  UsuarioService
} from '../../../core';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-personagem-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonToggleModule,
    MatCheckboxModule,
    MatProgressSpinnerModule,
    MatTooltipModule
  ],
  templateUrl: './personagem-list.component.html',
  styleUrl: './personagem-list.component.scss'
})
export class PersonagemListComponent implements OnInit {
  private readonly personagemService = inject(PersonagemService);
  private readonly usuarioService = inject(UsuarioService);
  readonly arquivoService = inject(ArquivoService);
  readonly userContext = inject(UserContextService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  personagens: Personagem[] = [];
  usuariosMap = new Map<number, string>();

  carregando = true;
  filtroStatus: 'TODOS' | StatusPersonagem = 'TODOS';
  apenasMeus = true;
  termoBusca = '';

  ngOnInit(): void {
    this.carregarDados();
  }

  carregarDados(): void {
    this.carregando = true;

    this.usuarioService.listar().subscribe({
      next: (usuarios) => {
        usuarios.forEach(u => {
          if (u.idUsuario) this.usuariosMap.set(u.idUsuario, u.nome);
        });
      }
    });

    this.personagemService.listar().subscribe({
      next: (lista) => {
        this.personagens = lista;
        this.carregando = false;
      },
      error: () => this.carregando = false
    });
  }

  get personagensFiltrados(): Personagem[] {
    const meuId = this.userContext.currentUserId();

    return this.personagens.filter(p => {
      const matchStatus =
        this.filtroStatus === 'TODOS' || p.status === this.filtroStatus;

      const idDono = (p.usuario as Usuario)?.idUsuario ?? (p.usuario as { idUsuario: number })?.idUsuario;
      const matchMeus = !this.apenasMeus || (meuId !== null && idDono === meuId);

      const busca = this.termoBusca.toLowerCase().trim();
      if (!busca) return matchStatus && matchMeus;

      const nomePersonagem = p.nome?.toLowerCase() || '';
      const nomeDono = this.getNomeDono(p).toLowerCase();

      return matchStatus && matchMeus && (
        nomePersonagem.includes(busca) ||
        nomeDono.includes(busca)
      );
    });
  }

  getNomeDono(p: Personagem): string {
    const id = (p.usuario as Usuario)?.idUsuario ?? (p.usuario as { idUsuario: number })?.idUsuario;
    if (id && this.usuariosMap.has(id)) {
      return this.usuariosMap.get(id)!;
    }
    return (p.usuario as Usuario)?.nome || `Jogador #${id || '?'}`;
  }

  ehDono(p: Personagem): boolean {
    const id = (p.usuario as Usuario)?.idUsuario ?? (p.usuario as { idUsuario: number })?.idUsuario;
    return id === this.userContext.currentUserId();
  }

  confirmarExclusao(p: Personagem, event: Event): void {
    event.stopPropagation();
    const data: ConfirmDialogData = {
      titulo: 'Excluir Personagem',
      mensagem: `Tem certeza que deseja excluir o personagem "${p.nome}"? Seus itens e fichas associadas serão removidos.`,
      textoConfirmar: 'Excluir',
      corBotao: 'warn',
      icone: 'warning'
    };

    const ref = this.dialog.open(ConfirmDialogComponent, { data, width: '420px' });
    ref.afterClosed().subscribe(confirmado => {
      if (confirmado && p.idPersonagem) {
        this.personagemService.remover(p.idPersonagem).subscribe({
          next: () => {
            this.snackBar.open('Personagem removido com sucesso!', 'OK', { duration: 3000 });
            this.carregarDados();
          }
        });
      }
    });
  }
}
