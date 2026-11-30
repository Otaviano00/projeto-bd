import { Component, effect, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';

import {
  Anotacao,
  AnotacaoService,
  UserContextService,
  Visibilidade
} from '../../../core';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { AnotacaoDialogComponent } from '../dialogs/anotacao-dialog.component';

@Component({
  selector: 'app-anotacao-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatButtonToggleModule,
    MatProgressSpinnerModule,
    MatTooltipModule
  ],
  templateUrl: './anotacao-list.component.html',
  styleUrl: './anotacao-list.component.scss'
})
export class AnotacaoListComponent implements OnInit {
  private readonly anotacaoService = inject(AnotacaoService);
  readonly userContext = inject(UserContextService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  anotacoes: Anotacao[] = [];
  carregando = false;
  filtroVisibilidade: 'TODAS' | Visibilidade = 'TODAS';
  termoBusca = '';

  constructor() {
    // Reage automaticamente quando o usuário ativo é alterado na navbar
    effect(() => {
      const id = this.userContext.currentUserId();
      if (id) {
        this.carregarAnotacoes(id);
      } else {
        this.anotacoes = [];
      }
    });
  }

  ngOnInit(): void {
    const id = this.userContext.currentUserId();
    if (id) {
      this.carregarAnotacoes(id);
    }
  }

  carregarAnotacoes(idUsuario: number): void {
    this.carregando = true;
    this.anotacaoService.listarPorUsuario(idUsuario).subscribe({
      next: (lista) => {
        this.anotacoes = lista;
        this.carregando = false;
      },
      error: () => this.carregando = false
    });
  }

  get anotacoesFiltradas(): Anotacao[] {
    return this.anotacoes.filter(a => {
      const matchVis =
        this.filtroVisibilidade === 'TODAS' || a.visibilidade === this.filtroVisibilidade;

      const busca = this.termoBusca.toLowerCase().trim();
      if (!busca) return matchVis;

      const titulo = a.titulo?.toLowerCase() || '';
      const conteudo = a.conteudo?.toLowerCase() || '';

      return matchVis && (titulo.includes(busca) || conteudo.includes(busca));
    });
  }

  abrirDialogNovaAnotacao(): void {
    const idUsuario = this.userContext.currentUserId();
    if (!idUsuario) {
      this.snackBar.open('Selecione um usuário ativo no topo para criar anotações.', 'OK', { duration: 4000 });
      return;
    }

    const ref = this.dialog.open(AnotacaoDialogComponent, { width: '520px' });
    ref.afterClosed().subscribe((dados: Partial<Anotacao> | undefined) => {
      if (dados) {
        const nova = {
          titulo: dados.titulo!,
          conteudo: dados.conteudo,
          visibilidade: dados.visibilidade
        } as Anotacao;

        this.anotacaoService.criar(idUsuario, nova).subscribe({
          next: (criada) => {
            this.snackBar.open(
              `Anotação #${criada.id?.numeroAnotacao} salva com sucesso! (Trigger BD)`,
              'OK',
              { duration: 3500 }
            );
            this.carregarAnotacoes(idUsuario);
          }
        });
      }
    });
  }

  abrirDialogEditarAnotacao(anotacao: Anotacao): void {
    const idUsuario = this.userContext.currentUserId();
    if (!idUsuario) return;

    const ref = this.dialog.open(AnotacaoDialogComponent, {
      data: { anotacao },
      width: '520px'
    });

    ref.afterClosed().subscribe((dados: Partial<Anotacao> | undefined) => {
      if (dados) {
        const payload = {
          ...anotacao,
          titulo: dados.titulo!,
          conteudo: dados.conteudo,
          visibilidade: dados.visibilidade
        };

        const num = anotacao.id!.numeroAnotacao;
        this.anotacaoService.atualizar(idUsuario, num, payload).subscribe({
          next: () => {
            this.snackBar.open('Anotação atualizada com sucesso!', 'OK', { duration: 3000 });
            this.carregarAnotacoes(idUsuario);
          }
        });
      }
    });
  }

  confirmarExclusao(anotacao: Anotacao): void {
    const idUsuario = this.userContext.currentUserId();
    if (!idUsuario) return;

    const num = anotacao.id!.numeroAnotacao;
    const data: ConfirmDialogData = {
      titulo: `Excluir Anotação #${num}`,
      mensagem: `Deseja realmente excluir a anotação "${anotacao.titulo}"?`,
      textoConfirmar: 'Excluir',
      corBotao: 'warn',
      icone: 'delete'
    };

    const ref = this.dialog.open(ConfirmDialogComponent, { data, width: '400px' });
    ref.afterClosed().subscribe(confirmado => {
      if (confirmado) {
        this.anotacaoService.remover(idUsuario, num).subscribe({
          next: () => {
            this.snackBar.open('Anotação excluída!', 'OK', { duration: 3000 });
            this.carregarAnotacoes(idUsuario);
          }
        });
      }
    });
  }
}
