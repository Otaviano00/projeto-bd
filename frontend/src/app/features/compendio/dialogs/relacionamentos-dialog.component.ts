import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Observable, map } from 'rxjs';
import { CenarioService, ItemService, NpcService } from '../../../core';

type TipoRelacionamento = 'itens' | 'npcs' | 'cenarios';

export interface RelacionamentosDialogData {
  tipo: TipoRelacionamento;
  id: number;
  nome: string;
}

interface DestinoRelacionado {
  id: number;
  nome: string;
  detalhe: string;
  rota: string[];
}

@Component({
  selector: 'app-relacionamentos-dialog',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule
  ],
  template: `
    <h2 mat-dialog-title class="dialog-title">
      <mat-icon color="primary">account_tree</mat-icon>
      Relações de {{ data.nome }}
    </h2>

    <mat-dialog-content class="dialog-content">
      <p class="hint">{{ textoContexto }}</p>

      @if (carregando) {
        <div class="state"><mat-spinner diameter="34"></mat-spinner></div>
      } @else if (erro) {
        <div class="error-state">
          <mat-icon>error</mat-icon>
          <p>{{ erro }}</p>
          <button mat-stroked-button color="primary" (click)="carregar()">Tentar novamente</button>
        </div>
      } @else if (destinos.length === 0) {
        <div class="state">
          <mat-icon>link_off</mat-icon>
          <p>Nenhum relacionamento encontrado.</p>
        </div>
      } @else {
        <div class="relation-list">
          @for (destino of destinos; track destino.id) {
            <a [routerLink]="destino.rota" (click)="dialogRef.close()">
              <mat-icon>{{ data.tipo === 'itens' ? 'shield_person' : 'campaign' }}</mat-icon>
              <span>
                <strong>{{ destino.nome }}</strong>
                <small>{{ destino.detalhe }}</small>
              </span>
              <mat-icon>chevron_right</mat-icon>
            </a>
          }
        </div>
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
      gap: 0.55rem;
    }
    .dialog-content {
      min-width: min(500px, 75vw);
    }
    .hint {
      margin-top: 0;
      color: #74666a;
    }
    .state {
      display: grid;
      min-height: 180px;
      place-items: center;
      color: #887a7e;
      text-align: center;
    }
    .error-state {
      display: grid;
      min-height: 180px;
      place-items: center;
      color: #8b1e2d;
      text-align: center;
    }
    .relation-list {
      display: grid;
      gap: 0.6rem;
    }
    .relation-list a {
      display: grid;
      grid-template-columns: 28px minmax(0, 1fr) 24px;
      align-items: center;
      gap: 0.65rem;
      padding: 0.8rem;
      border: 1px solid #eee4e6;
      border-radius: 7px;
      color: inherit;
      text-decoration: none;
    }
    .relation-list span {
      display: flex;
      flex-direction: column;
    }
    .relation-list small {
      color: #887a7e;
    }
  `]
})
export class RelacionamentosDialogComponent implements OnInit {
  readonly dialogRef = inject(MatDialogRef<RelacionamentosDialogComponent>);
  readonly data = inject<RelacionamentosDialogData>(MAT_DIALOG_DATA);
  private readonly itemService = inject(ItemService);
  private readonly npcService = inject(NpcService);
  private readonly cenarioService = inject(CenarioService);

  destinos: DestinoRelacionado[] = [];
  carregando = true;
  erro = '';

  get textoContexto(): string {
    switch (this.data.tipo) {
      case 'itens':
        return 'Personagens que possuem este item em seus inventários.';
      case 'npcs':
        return 'Campanhas em que este NPC foi vinculado.';
      case 'cenarios':
        return 'Campanhas que utilizam este cenário.';
    }
  }

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.carregando = true;
    this.erro = '';
    this.carregarDestinos().subscribe({
      next: (destinos) => {
        this.destinos = destinos;
        this.carregando = false;
      },
      error: () => {
        this.carregando = false;
        this.erro = 'Não foi possível carregar os relacionamentos.';
      }
    });
  }

  private carregarDestinos(): Observable<DestinoRelacionado[]> {
    switch (this.data.tipo) {
      case 'itens':
        return this.itemService.buscarPersonagens(this.data.id).pipe(
          map((personagens) => personagens.map((personagem) => ({
            id: personagem.idPersonagem!,
            nome: personagem.nome,
            detalhe: `Personagem #${personagem.idPersonagem}`,
            rota: ['/personagens', String(personagem.idPersonagem)]
          })))
        );
      case 'npcs':
        return this.npcService.buscarCampanhas(this.data.id).pipe(
          map((campanhas) => campanhas.map((campanha) => ({
            id: campanha.idCampanha!,
            nome: campanha.nome,
            detalhe: campanha.status ?? 'Campanha',
            rota: ['/campanhas', String(campanha.idCampanha)]
          })))
        );
      case 'cenarios':
        return this.cenarioService.buscarCampanhas(this.data.id).pipe(
          map((campanhas) => campanhas.map((campanha) => ({
            id: campanha.idCampanha!,
            nome: campanha.nome,
            detalhe: campanha.status ?? 'Campanha',
            rota: ['/campanhas', String(campanha.idCampanha)]
          })))
        );
    }
  }
}
