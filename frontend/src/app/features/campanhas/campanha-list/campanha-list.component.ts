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
import { catchError, forkJoin, of } from 'rxjs';

import {
  Campanha,
  CampanhaService,
  PersonagemService,
  Sistema,
  SistemaService,
  StatusCampanha,
  UserContextService,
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
  private readonly personagemService = inject(PersonagemService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
  readonly userContext = inject(UserContextService);

  campanhas: Campanha[] = [];
  campanhasParticipadas = new Set<number>();
  usuariosMap = new Map<number, string>();
  sistemasMap = new Map<number, string>();

  carregando = true;
  erroParticipacoes = false;
  filtroStatus: 'TODAS' | StatusCampanha = 'TODAS';
  filtroPapel: 'TODAS' | 'MESTRANDO' | 'PARTICIPANDO' = 'TODAS';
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
        this.carregarParticipacoes();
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
      const matchPapel =
        this.filtroPapel === 'TODAS' ||
        (this.filtroPapel === 'MESTRANDO' && this.ehMestre(c)) ||
        (this.filtroPapel === 'PARTICIPANDO' &&
          !!c.idCampanha &&
          this.campanhasParticipadas.has(c.idCampanha));

      const busca = this.termoBusca.toLowerCase().trim();
      if (!busca) return matchStatus && matchPapel;

      const nomeCampanha = c.nome?.toLowerCase() || '';
      const nomeMestre = this.getNomeMestre(c).toLowerCase();
      const nomeSistema = this.getNomeSistema(c).toLowerCase();

      return matchStatus && matchPapel && (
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

  ehMestre(campanha: Campanha): boolean {
    const idMestre = (campanha.mestre as Usuario)?.idUsuario ??
      (campanha.mestre as { idUsuario: number })?.idUsuario;
    return idMestre === this.userContext.currentUserId();
  }

  participa(campanha: Campanha): boolean {
    return !!campanha.idCampanha && this.campanhasParticipadas.has(campanha.idCampanha);
  }

  private carregarParticipacoes(): void {
    const idUsuario = this.userContext.currentUserId();
    if (!idUsuario) {
      this.carregando = false;
      return;
    }

    this.personagemService.listar().subscribe({
      next: (personagens) => {
        const meus = personagens.filter(
          (p) => ((p.usuario as Usuario).idUsuario ?? p.usuario.idUsuario) === idUsuario
        );

        if (meus.length === 0) {
          this.campanhasParticipadas.clear();
          this.carregando = false;
          return;
        }

        forkJoin(
          meus.map((personagem) =>
            this.personagemService.buscarSessoes(personagem.idPersonagem!).pipe(
              catchError(() => {
                this.erroParticipacoes = true;
                return of([]);
              })
            )
          )
        ).subscribe({
          next: (sessoesPorPersonagem) => {
            this.campanhasParticipadas = new Set(
              sessoesPorPersonagem
                .flat()
                .map((sessao) => sessao.id?.idCampanha)
                .filter((id): id is number => !!id)
            );
            this.carregando = false;
          },
          error: () => this.carregando = false
        });
      },
      error: () => {
        this.erroParticipacoes = true;
        this.carregando = false;
      }
    });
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
