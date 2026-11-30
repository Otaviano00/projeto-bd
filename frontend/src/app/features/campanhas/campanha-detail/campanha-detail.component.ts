import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';

import {
  Campanha,
  CampanhaService,
  Cenario,
  NPC,
  Sessao,
  SessaoService,
  Sistema,
  SistemaService,
  StatusCampanhaNPC,
  UserContextService,
  Usuario,
  UsuarioService
} from '../../../core';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { SessaoDialogComponent } from '../dialogs/sessao-dialog.component';
import { SessaoPersonagensDialogComponent } from '../dialogs/sessao-personagens-dialog.component';
import { AssociarNpcDialogComponent } from '../dialogs/associar-npc-dialog.component';
import { AssociarCenarioDialogComponent } from '../dialogs/associar-cenario-dialog.component';

@Component({
  selector: 'app-campanha-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatTabsModule,
    MatChipsModule,
    MatProgressSpinnerModule,
    MatTooltipModule
  ],
  templateUrl: './campanha-detail.component.html',
  styleUrl: './campanha-detail.component.scss'
})
export class CampanhaDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly campanhaService = inject(CampanhaService);
  private readonly sessaoService = inject(SessaoService);
  private readonly usuarioService = inject(UsuarioService);
  private readonly sistemaService = inject(SistemaService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
  readonly userContext = inject(UserContextService);

  idCampanha!: number;
  campanha?: Campanha;
  nomeMestre = '';
  nomeSistema = '';

  sessoes: Sessao[] = [];
  npcs: NPC[] = [];
  cenarios: Cenario[] = [];

  carregando = true;
  executandoAcao = false;

  get ehMestre(): boolean {
    const idMestre = this.campanha
      ? (this.campanha.mestre as Usuario)?.idUsuario ??
        (this.campanha.mestre as { idUsuario: number })?.idUsuario
      : null;
    return idMestre === this.userContext.currentUserId();
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.idCampanha = +id;
      this.carregarTodosDados();
    }
  }

  carregarTodosDados(): void {
    this.carregando = true;

    this.campanhaService.buscarPorId(this.idCampanha).subscribe({
      next: (c) => {
        this.campanha = c;
        this.carregarNomes(c);
        this.carregarSessoes();
        this.carregarNPCs();
        this.carregarCenarios();
        this.carregando = false;
      },
      error: () => this.carregando = false
    });
  }

  private carregarNomes(c: Campanha): void {
    const idMestre = (c.mestre as Usuario)?.idUsuario ?? (c.mestre as { idUsuario: number })?.idUsuario;
    if (idMestre) {
      this.usuarioService.buscarPorId(idMestre).subscribe({
        next: (u) => this.nomeMestre = u.nome,
        error: () => this.nomeMestre = `Mestre #${idMestre}`
      });
    }

    const idSistema = (c.sistema as Sistema)?.idSistema ?? (c.sistema as { idSistema: number })?.idSistema;
    if (idSistema) {
      this.sistemaService.buscarPorId(idSistema).subscribe({
        next: (s) => this.nomeSistema = `${s.nome} ${s.edicao ? '(' + s.edicao + ')' : ''}`,
        error: () => this.nomeSistema = `Sistema #${idSistema}`
      });
    }
  }

  carregarSessoes(): void {
    this.sessaoService.listarPorCampanha(this.idCampanha).subscribe({
      next: (lista) => this.sessoes = lista
    });
  }

  carregarNPCs(): void {
    this.campanhaService.buscarNPCs(this.idCampanha).subscribe({
      next: (lista) => this.npcs = lista
    });
  }

  carregarCenarios(): void {
    this.campanhaService.buscarCenarios(this.idCampanha).subscribe({
      next: (lista) => this.cenarios = lista
    });
  }

  // ---- Ações da Campanha (Stored Procedure) ----

  confirmarEncerramento(): void {
    const data: ConfirmDialogData = {
      titulo: 'Encerrar Campanha',
      mensagem: 'Deseja realmente encerrar esta campanha? A Stored Procedure "sp_encerrar_campanha" será executada no banco, definindo a campanha como INATIVA e encerrando todas as sessões em aberto.',
      textoConfirmar: 'Encerrar Campanha',
      corBotao: 'warn',
      icone: 'flag'
    };

    const ref = this.dialog.open(ConfirmDialogComponent, { data, width: '460px' });
    ref.afterClosed().subscribe((confirmado) => {
      if (confirmado) {
        this.executandoAcao = true;
        this.campanhaService.encerrar(this.idCampanha).subscribe({
          next: (resultado) => {
            this.snackBar.open(
              `Campanha encerrada com sucesso! ${resultado.sessoesEncerradas} sessão(ões) finalizada(s).`,
              'OK',
              { duration: 5000 }
            );
            this.executandoAcao = false;
            this.carregarTodosDados();
          },
          error: () => this.executandoAcao = false
        });
      }
    });
  }

  // ---- Sessões ----

  abrirDialogNovaSessao(): void {
    const ref = this.dialog.open(SessaoDialogComponent, {
      data: { idCampanha: this.idCampanha },
      width: '520px'
    });

    ref.afterClosed().subscribe((dadosSessao: Partial<Sessao> | undefined) => {
      if (dadosSessao) {
        const novaSessao = {
          dataHora: dadosSessao.dataHora!,
          resumoNarrativo: dadosSessao.resumoNarrativo
        } as Sessao;

        this.sessaoService.criar(this.idCampanha, novaSessao).subscribe({
          next: (criada) => {
            this.snackBar.open(`Sessão #${criada.id?.numeroSessao} criada com sucesso!`, 'OK', { duration: 3000 });
            this.carregarSessoes();
          }
        });
      }
    });
  }

  abrirDialogEditarSessao(sessao: Sessao): void {
    const ref = this.dialog.open(SessaoDialogComponent, {
      data: { idCampanha: this.idCampanha, sessao },
      width: '520px'
    });

    ref.afterClosed().subscribe((dadosAtualizados: Partial<Sessao> | undefined) => {
      if (dadosAtualizados) {
        const payload: Sessao = {
          ...sessao,
          dataHora: dadosAtualizados.dataHora!,
          resumoNarrativo: dadosAtualizados.resumoNarrativo
        };

        const numSessao = sessao.id!.numeroSessao;
        this.sessaoService.atualizar(this.idCampanha, numSessao, payload).subscribe({
          next: () => {
            this.snackBar.open('Sessão atualizada com sucesso!', 'OK', { duration: 3000 });
            this.carregarSessoes();
          }
        });
      }
    });
  }

  confirmarExclusaoSessao(sessao: Sessao): void {
    const num = sessao.id!.numeroSessao;
    const data: ConfirmDialogData = {
      titulo: `Excluir Sessão #${num}`,
      mensagem: `Deseja realmente excluir a sessão #${num}? Esta ação é irreversível.`,
      textoConfirmar: 'Excluir',
      corBotao: 'warn',
      icone: 'delete'
    };

    const ref = this.dialog.open(ConfirmDialogComponent, { data, width: '420px' });
    ref.afterClosed().subscribe(confirmado => {
      if (confirmado) {
        this.sessaoService.remover(this.idCampanha, num).subscribe({
          next: () => {
            this.snackBar.open(`Sessão #${num} excluída!`, 'OK', { duration: 3000 });
            this.carregarSessoes();
          }
        });
      }
    });
  }

  renumerarSessoes(): void {
    const data: ConfirmDialogData = {
      titulo: 'Renumerar Sessões',
      mensagem: 'Deseja executar a Stored Procedure "sp_renumerar_sessoes"? Ela reorganizará cronologicamente a numeração de todas as sessões desta campanha (1, 2, 3...).',
      textoConfirmar: 'Renumerar',
      corBotao: 'primary',
      icone: 'format_list_numbered'
    };

    const ref = this.dialog.open(ConfirmDialogComponent, { data, width: '450px' });
    ref.afterClosed().subscribe(confirmado => {
      if (confirmado) {
        this.executandoAcao = true;
        this.sessaoService.renumerar(this.idCampanha).subscribe({
          next: (res) => {
            this.snackBar.open(`Sessões renumeradas com sucesso! Total: ${res.totalSessoes}`, 'OK', { duration: 4000 });
            this.executandoAcao = false;
            this.carregarSessoes();
          },
          error: () => this.executandoAcao = false
        });
      }
    });
  }

  gerenciarPresenca(sessao: Sessao): void {
    this.dialog.open(SessaoPersonagensDialogComponent, {
      data: {
        idCampanha: this.idCampanha,
        sessao,
        podeGerenciar: this.ehMestre
      },
      width: '520px'
    });
  }

  // ---- NPCs ----

  abrirDialogAssociarNpc(): void {
    const idsJaVinculados = this.npcs.map(n => n.idNpc!);
    const ref = this.dialog.open(AssociarNpcDialogComponent, {
      data: { npcsJaVinculadosIds: idsJaVinculados },
      width: '440px'
    });

    ref.afterClosed().subscribe((res: { idNpc: number; status: StatusCampanhaNPC } | undefined) => {
      if (res) {
        this.campanhaService.associarNPC(this.idCampanha, res.idNpc, res.status).subscribe({
          next: () => {
            this.snackBar.open('NPC vinculado à campanha!', 'OK', { duration: 3000 });
            this.carregarNPCs();
          }
        });
      }
    });
  }

  desassociarNpc(npc: NPC): void {
    this.campanhaService.desassociarNPC(this.idCampanha, npc.idNpc!).subscribe({
      next: () => {
        this.snackBar.open(`NPC "${npc.nome}" desvinculado!`, 'OK', { duration: 3000 });
        this.carregarNPCs();
      }
    });
  }

  // ---- Cenários ----

  abrirDialogAssociarCenario(): void {
    const idsJaVinculados = this.cenarios.map(c => c.idCenario!);
    const ref = this.dialog.open(AssociarCenarioDialogComponent, {
      data: { cenariosJaVinculadosIds: idsJaVinculados },
      width: '440px'
    });

    ref.afterClosed().subscribe((idCenario: number | undefined) => {
      if (idCenario) {
        this.campanhaService.associarCenario(this.idCampanha, idCenario).subscribe({
          next: () => {
            this.snackBar.open('Cenário vinculado à campanha!', 'OK', { duration: 3000 });
            this.carregarCenarios();
          }
        });
      }
    });
  }

  desassociarCenario(cenario: Cenario): void {
    this.campanhaService.desassociarCenario(this.idCampanha, cenario.idCenario!).subscribe({
      next: () => {
        this.snackBar.open(`Cenário "${cenario.nome}" desvinculado!`, 'OK', { duration: 3000 });
        this.carregarCenarios();
      }
    });
  }
}
