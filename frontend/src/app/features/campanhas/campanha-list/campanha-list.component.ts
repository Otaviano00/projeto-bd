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
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';

import {
  Campanha,
  CampanhaService,
  Sistema,
  SistemaService,
  StatusCampanha,
  Usuario,
  UsuarioService
} from '../../../core';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-campanha-list',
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
    MatProgressSpinnerModule,
    MatTooltipModule
  ],
  templateUrl: './campanha-list.component.html',
  styleUrl: './campanha-list.component.scss'
})
export class CampanhaListComponent implements OnInit {
  private readonly campanhaService = inject(CampanhaService);
  private readonly usuarioService = inject(UsuarioService);
  private readonly sistemaService = inject(SistemaService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  campanhas: Campanha[] = [];
  usuariosMap = new Map<number, string>();
  sistemasMap = new Map<number, string>();

  carregando = true;
  filtroStatus: 'TODAS' | StatusCampanha = 'TODAS';
  termoBusca = '';

  ngOnInit(): void {
    this.carregarDados();
  }

  carregarDados(): void {
    this.carregando = true;

    // Carrega usuários e sistemas em paralelo para lookup rápido dos nomes
    this.usuarioService.listar().subscribe({
      next: (usuarios) => {
        usuarios.forEach(u => {
          if (u.idUsuario) this.usuariosMap.set(u.idUsuario, u.nome);
        });
      }
    });

    this.sistemaService.listar().subscribe({
      next: (sistemas) => {
        sistemas.forEach(s => {
          if (s.idSistema) this.sistemasMap.set(s.idSistema, s.nome);
        });
      }
    });

    this.campanhaService.listar().subscribe({
      next: (lista) => {
        this.campanhas = lista;
        this.carregando = false;
      },
      error: () => {
        this.carregando = false;
      }
    });
  }

  get campanhasFiltradas(): Campanha[] {
    return this.campanhas.filter(c => {
      const matchStatus =
        this.filtroStatus === 'TODAS' || c.status === this.filtroStatus;

      const busca = this.termoBusca.toLowerCase().trim();
      if (!busca) return matchStatus;

      const nomeCampanha = c.nome?.toLowerCase() || '';
      const nomeMestre = this.getNomeMestre(c).toLowerCase();
      const nomeSistema = this.getNomeSistema(c).toLowerCase();

      return matchStatus && (
        nomeCampanha.includes(busca) ||
        nomeMestre.includes(busca) ||
        nomeSistema.includes(busca)
      );
    });
  }

  getNomeMestre(campanha: Campanha): string {
    const id = (campanha.mestre as Usuario)?.idUsuario ?? (campanha.mestre as { idUsuario: number })?.idUsuario;
    if (id && this.usuariosMap.has(id)) {
      return this.usuariosMap.get(id)!;
    }
    return (campanha.mestre as Usuario)?.nome || `Mestre #${id || '?'}`;
  }

  getNomeSistema(campanha: Campanha): string {
    const id = (campanha.sistema as Sistema)?.idSistema ?? (campanha.sistema as { idSistema: number })?.idSistema;
    if (id && this.sistemasMap.has(id)) {
      return this.sistemasMap.get(id)!;
    }
    return (campanha.sistema as Sistema)?.nome || `Sistema #${id || '?'}`;
  }

  confirmarExclusao(campanha: Campanha, event: Event): void {
    event.stopPropagation();
    const data: ConfirmDialogData = {
      titulo: 'Excluir Campanha',
      mensagem: `Tem certeza que deseja excluir a campanha "${campanha.nome}"? Esta ação removerá também as sessões e vínculos associados.`,
      textoConfirmar: 'Excluir',
      corBotao: 'warn',
      icone: 'warning'
    };

    const ref = this.dialog.open(ConfirmDialogComponent, { data, width: '420px' });
    ref.afterClosed().subscribe(confirmado => {
      if (confirmado && campanha.idCampanha) {
        this.campanhaService.remover(campanha.idCampanha).subscribe({
          next: () => {
            this.snackBar.open('Campanha removida com sucesso!', 'OK', { duration: 3000 });
            this.carregarDados();
          }
        });
      }
    });
  }
}
