import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';

import {
  Personagem,
  PersonagemService,
  Sessao,
  SessaoService,
  UserContextService,
  Usuario
} from '../../../core';
import {
  ConfirmDialogComponent,
  ConfirmDialogData
} from '../../../shared/components/confirm-dialog/confirm-dialog.component';

export interface SessaoPersonagensDialogData {
  idCampanha: number;
  sessao: Sessao;
  podeGerenciar: boolean;
}

@Component({
  selector: 'app-sessao-personagens-dialog',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatListModule,
    MatProgressSpinnerModule
  ],
  template: `
    <h2 mat-dialog-title class="dialog-title">
      <mat-icon color="primary">groups</mat-icon>
      Presença na Sessão #{{ data.sessao.id?.numeroSessao }}
    </h2>

    <mat-dialog-content class="dialog-body">
      <!-- Seletor para adicionar novo personagem participante -->
      <div class="add-row">
        <mat-form-field appearance="outline" class="select-field">
          <mat-label>{{ data.podeGerenciar ? 'Adicionar Personagem' : 'Meu personagem' }}</mat-label>
          <mat-select [(ngModel)]="idPersonagemSelecionado">
            @for (p of personagensDisponiveis; track p.idPersonagem) {
              <mat-option [value]="p.idPersonagem">
                {{ p.nome }} ({{ p.status }})
              </mat-option>
            }
          </mat-select>
        </mat-form-field>

        <button
          mat-flat-button
          color="primary"
          [disabled]="!idPersonagemSelecionado || adicionando"
          (click)="adicionarParticipante()"
          class="btn-add"
        >
          <mat-icon>person_add</mat-icon>
          Presença
        </button>
      </div>

      <!-- Lista de participantes presentes -->
      <h3 class="section-title">Personagens Presentes ({{ presentes.length }}):</h3>

      @if (carregando) {
        <div class="loading-box">
          <mat-spinner diameter="32"></mat-spinner>
        </div>
      } @else if (participantesVisiveis.length === 0) {
        <p class="empty-text">
          {{ data.podeGerenciar ? 'Nenhum personagem registrado nesta sessão ainda.' : 'Você ainda não entrou nesta sessão.' }}
        </p>
        @if (!data.podeGerenciar && meusPersonagens.length === 0) {
          <button mat-stroked-button color="primary" (click)="criarPersonagem()">
            <mat-icon>person_add</mat-icon>
            Criar personagem
          </button>
        }
      } @else {
        <mat-list class="characters-list">
          @for (p of participantesVisiveis; track p.idPersonagem) {
            <mat-list-item class="character-item">
              <mat-icon matListItemIcon>person</mat-icon>
              <div matListItemTitle class="item-name">{{ p.nome }}</div>
              <div matListItemLine class="item-status">Status: {{ p.status }}</div>
              <button
                mat-icon-button
                color="warn"
                matListItemMeta
                matTooltip="Remover presença"
                (click)="removerParticipante(p.idPersonagem!)"
              >
                <mat-icon>delete_outline</mat-icon>
              </button>
            </mat-list-item>
          }
        </mat-list>
      }
    </mat-dialog-content>

    <mat-dialog-actions align="end">
      <button mat-button (click)="dialogRef.close()">Fechar</button>
    </mat-dialog-actions>
  `,
  styles: [`
    .dialog-title {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    .dialog-body {
      min-width: 440px;
      max-height: 500px;
    }
    .add-row {
      display: flex;
      gap: 0.75rem;
      align-items: center;
      margin-top: 0.5rem;

      .select-field {
        flex: 1;
      }
      .btn-add {
        height: 54px;
        margin-bottom: 22px;
      }
    }
    .section-title {
      font-size: 1rem;
      margin: 0.5rem 0;
      color: #333;
    }
    .empty-text {
      color: #777;
      font-style: italic;
      padding: 1rem 0;
    }
    .characters-list {
      max-height: 250px;
      overflow-y: auto;
      border: 1px solid #eee;
      border-radius: 6px;
    }
    .loading-box {
      display: flex;
      justify-content: center;
      padding: 2rem;
    }
  `]
})
export class SessaoPersonagensDialogComponent implements OnInit {
  readonly dialogRef = inject(MatDialogRef<SessaoPersonagensDialogComponent>);
  readonly data = inject<SessaoPersonagensDialogData>(MAT_DIALOG_DATA);

  private readonly sessaoService = inject(SessaoService);
  private readonly personagemService = inject(PersonagemService);
  private readonly snackBar = inject(MatSnackBar);
  private readonly dialog = inject(MatDialog);
  private readonly router = inject(Router);
  readonly userContext = inject(UserContextService);

  presentes: Personagem[] = [];
  todosPersonagens: Personagem[] = [];
  idPersonagemSelecionado?: number;

  carregando = true;
  adicionando = false;

  ngOnInit(): void {
    this.carregarDados();
  }

  carregarDados(): void {
    this.carregando = true;
    const numSessao = this.data.sessao.id!.numeroSessao;

    // Busca presentes
    this.sessaoService.buscarPersonagens(this.data.idCampanha, numSessao).subscribe({
      next: (lista) => {
        this.presentes = lista;
        this.carregando = false;
      },
      error: () => this.carregando = false
    });

    // Busca todos do compêndio
    this.personagemService.listar().subscribe({
      next: (todos) => this.todosPersonagens = todos
    });
  }

  get personagensDisponiveis(): Personagem[] {
    const presentesIds = new Set(this.presentes.map(p => p.idPersonagem));
    return this.todosPersonagens.filter(
      (p) => !presentesIds.has(p.idPersonagem) &&
        (this.data.podeGerenciar || this.ehMeuPersonagem(p))
    );
  }

  get meusPersonagens(): Personagem[] {
    return this.todosPersonagens.filter((p) => this.ehMeuPersonagem(p));
  }

  get participantesVisiveis(): Personagem[] {
    return this.data.podeGerenciar
      ? this.presentes
      : this.presentes.filter((p) => this.ehMeuPersonagem(p));
  }

  adicionarParticipante(): void {
    if (!this.idPersonagemSelecionado) return;

    this.adicionando = true;
    const numSessao = this.data.sessao.id!.numeroSessao;

    this.sessaoService.associarPersonagem(this.data.idCampanha, numSessao, this.idPersonagemSelecionado).subscribe({
      next: () => {
        this.snackBar.open('Presença registrada!', 'OK', { duration: 2500 });
        this.idPersonagemSelecionado = undefined;
        this.adicionando = false;
        this.carregarDados();
      },
      error: () => this.adicionando = false
    });
  }

  removerParticipante(idPersonagem: number): void {
    const data: ConfirmDialogData = {
      titulo: 'Sair desta sessão',
      mensagem: 'Deseja remover a presença deste personagem na sessão?',
      textoConfirmar: 'Remover presença',
      corBotao: 'warn',
      icone: 'logout'
    };

    this.dialog.open(ConfirmDialogComponent, { data, width: '420px' })
      .afterClosed()
      .subscribe((confirmado) => {
        if (!confirmado) {
          return;
        }

        const numSessao = this.data.sessao.id!.numeroSessao;
        this.sessaoService.desassociarPersonagem(this.data.idCampanha, numSessao, idPersonagem).subscribe({
          next: () => {
            this.snackBar.open('Presença removida!', 'OK', { duration: 2500 });
            this.carregarDados();
          }
        });
      });
  }

  criarPersonagem(): void {
    this.dialogRef.close();
    void this.router.navigate(['/personagens/novo'], {
      queryParams: { returnUrl: `/campanhas/${this.data.idCampanha}` }
    });
  }

  private ehMeuPersonagem(personagem: Personagem): boolean {
    const idUsuario = (personagem.usuario as Usuario)?.idUsuario ??
      (personagem.usuario as { idUsuario: number })?.idUsuario;
    return idUsuario === this.userContext.currentUserId();
  }
}
