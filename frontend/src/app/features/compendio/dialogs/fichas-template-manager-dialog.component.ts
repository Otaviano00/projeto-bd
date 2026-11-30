import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';

import {
  ArquivoService,
  FichasTemplate,
  FichasTemplateService,
  Sistema,
  TipoFicha
} from '../../../core';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { FichaViewerDialogComponent } from '../../../shared/components/ficha-viewer/ficha-viewer-dialog.component';
import { FichaTemplateDialogComponent } from './ficha-template-dialog.component';

export interface FichasTemplateManagerData {
  sistema: Sistema;
}

@Component({
  selector: 'app-fichas-template-manager-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatProgressSpinnerModule
  ],
  template: `
    <div class="dialog-header">
      <h2 mat-dialog-title class="dialog-title">
        <mat-icon color="primary">description</mat-icon>
        Templates de Ficha: {{ data.sistema.nome }}
      </h2>
      <button mat-icon-button (click)="dialogRef.close()">
        <mat-icon>close</mat-icon>
      </button>
    </div>

    <mat-dialog-content class="dialog-body">
      <div class="action-strip">
        <p class="desc">
          Modelos de ficha em branco (PDF ou imagem) disponibilizados para preenchimento pelos jogadores ou mestres neste sistema.
        </p>
        <button mat-flat-button color="primary" (click)="abrirDialogNovoTemplate()">
          <mat-icon>add</mat-icon>
          Cadastrar Template
        </button>
      </div>

      @if (carregando) {
        <div class="loading-box">
          <mat-spinner diameter="36"></mat-spinner>
          <p>Carregando modelos de ficha...</p>
        </div>
      } @else if (templates.length === 0) {
        <div class="empty-box">
          <mat-icon class="empty-icon">description</mat-icon>
          <p>Nenhum modelo de ficha cadastrado para este sistema.</p>
          <button mat-stroked-button (click)="abrirDialogNovoTemplate()">
            Cadastrar Primeiro Template
          </button>
        </div>
      } @else {
        <div class="templates-list">
          @for (t of templates; track t.id?.numeroFicha) {
            <div class="template-item">
              <div class="template-info">
                <span class="num-badge">#{{ t.id?.numeroFicha }}</span>
                <span class="tipo-badge" [ngClass]="t.tipo.toLowerCase()">
                  {{ t.tipo }}
                </span>
                <span class="file-label">Arquivo de Ficha (BLOB)</span>
              </div>

              <div class="template-actions">
                <button
                  mat-stroked-button
                  color="primary"
                  (click)="visualizarTemplate(t)"
                >
                  <mat-icon>visibility</mat-icon>
                  Visualizar
                </button>

                <button
                  mat-icon-button
                  color="primary"
                  (click)="editarTemplate(t)"
                  matTooltip="Editar tipo ou substituir arquivo"
                >
                  <mat-icon>edit</mat-icon>
                </button>

                <button
                  mat-icon-button
                  color="warn"
                  (click)="confirmarExclusao(t)"
                  matTooltip="Excluir template"
                >
                  <mat-icon>delete_outline</mat-icon>
                </button>
              </div>
            </div>
          }
        </div>
      }
    </mat-dialog-content>

    <mat-dialog-actions align="end">
      <button mat-button (click)="dialogRef.close()">Fechar</button>
    </mat-dialog-actions>
  `,
  styles: [`
    .dialog-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.5rem 1rem 0 1rem;
    }
    .dialog-title {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      margin: 0;
      font-size: 1.35rem;
    }
    .dialog-body {
      min-width: 540px;
      max-height: 550px;
    }
    .action-strip {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 1rem;
      margin-bottom: 1.25rem;
      padding-bottom: 0.75rem;
      border-bottom: 1px solid #eee;

      .desc {
        color: #666;
        font-size: 0.88rem;
        margin: 0;
        max-width: 360px;
      }
    }
    .loading-box, .empty-box {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 3rem 1rem;
      color: #777;
      text-align: center;

      .empty-icon {
        font-size: 44px;
        width: 44px;
        height: 44px;
        color: #bbb;
        margin-bottom: 0.5rem;
      }
    }
    .templates-list {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }
    .template-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.75rem 1rem;
      border: 1px solid #e8e4de;
      border-radius: 6px;
      background: #faf8f5;

      .template-info {
        display: flex;
        align-items: center;
        gap: 0.75rem;

        .num-badge {
          font-weight: 700;
          color: #8c2a3e;
          font-size: 0.95rem;
        }

        .tipo-badge {
          font-size: 0.72rem;
          font-weight: 700;
          padding: 0.15rem 0.55rem;
          border-radius: 12px;
          text-transform: uppercase;
          background: #e0e0e0;

          &.personagem {
            background: #e8f5e9;
            color: #1b5e20;
          }
          &.npc {
            background: #e3f2fd;
            color: #0d47a1;
          }
          &.monstro {
            background: #fbe9e7;
            color: #bf360c;
          }
          &.item {
            background: #fff8e1;
            color: #f57f17;
          }
        }

        .file-label {
          font-size: 0.85rem;
          color: #666;
        }
      }

      .template-actions {
        display: flex;
        align-items: center;
        gap: 0.5rem;
      }
    }
  `]
})
export class FichasTemplateManagerDialogComponent implements OnInit {
  readonly dialogRef = inject(MatDialogRef<FichasTemplateManagerDialogComponent>);
  readonly data = inject<FichasTemplateManagerData>(MAT_DIALOG_DATA);
  private readonly fichasService = inject(FichasTemplateService);
  private readonly arquivoService = inject(ArquivoService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  templates: FichasTemplate[] = [];
  carregando = true;

  ngOnInit(): void {
    this.carregarTemplates();
  }

  carregarTemplates(): void {
    this.carregando = true;
    this.fichasService.listarPorSistema(this.data.sistema.idSistema!).subscribe({
      next: (lista) => {
        this.templates = lista;
        this.carregando = false;
      },
      error: () => this.carregando = false
    });
  }

  abrirDialogNovoTemplate(): void {
    const ref = this.dialog.open(FichaTemplateDialogComponent, {
      data: { sistema: this.data.sistema },
      width: '450px'
    });

    ref.afterClosed().subscribe((res: { tipo: TipoFicha; arquivo: File } | undefined) => {
      if (res) {
        this.fichasService.criar(this.data.sistema.idSistema!, res.tipo, res.arquivo).subscribe({
          next: () => {
            this.snackBar.open('Modelo de ficha cadastrado com sucesso!', 'OK', { duration: 3000 });
            this.carregarTemplates();
          }
        });
      }
    });
  }

  visualizarTemplate(t: FichasTemplate): void {
    const url = this.arquivoService.getFichaTemplateUrl(
      this.data.sistema.idSistema!,
      t.id!.numeroFicha!
    );

    this.dialog.open(FichaViewerDialogComponent, {
      data: {
        titulo: `Template #${t.id?.numeroFicha} - ${t.tipo} (${this.data.sistema.nome})`,
        url
      },
      width: '80vw',
      maxWidth: '1000px'
    });
  }

  editarTemplate(template: FichasTemplate): void {
    const ref = this.dialog.open(FichaTemplateDialogComponent, {
      data: { sistema: this.data.sistema, template },
      width: '450px'
    });

    ref.afterClosed().subscribe((res: { tipo: TipoFicha; arquivo?: File } | undefined) => {
      if (!res) {
        return;
      }

      const idSistema = this.data.sistema.idSistema!;
      const numeroFicha = template.id!.numeroFicha!;
      this.fichasService.atualizar(idSistema, numeroFicha, {
        ...template,
        tipo: res.tipo
      }).subscribe({
        next: () => {
          if (!res.arquivo) {
            this.snackBar.open('Template atualizado.', 'OK', { duration: 3000 });
            this.carregarTemplates();
            return;
          }

          this.arquivoService.salvarFichaTemplate(
            idSistema,
            numeroFicha,
            res.arquivo
          ).subscribe({
            next: () => {
              this.snackBar.open('Template e arquivo atualizados.', 'OK', { duration: 3000 });
              this.carregarTemplates();
            },
            error: () => {
              this.fichasService.atualizar(idSistema, numeroFicha, {
                ...template,
                tipo: template.tipo
              }).subscribe({
                next: () => {
                  this.snackBar.open(
                    'O arquivo não foi substituído. O tipo original foi restaurado.',
                    'OK',
                    { duration: 5000 }
                  );
                  this.carregarTemplates();
                },
                error: () => {
                  this.snackBar.open(
                    'O tipo foi alterado, mas o arquivo não. Edite o template novamente.',
                    'OK',
                    { duration: 7000 }
                  );
                  this.carregarTemplates();
                }
              });
            }
          });
        }
      });
    });
  }

  confirmarExclusao(t: FichasTemplate): void {
    const num = t.id!.numeroFicha!;
    const data: ConfirmDialogData = {
      titulo: 'Excluir Modelo de Ficha',
      mensagem: `Deseja excluir o template de ficha #${num}?`,
      textoConfirmar: 'Excluir',
      corBotao: 'warn',
      icone: 'delete'
    };

    const ref = this.dialog.open(ConfirmDialogComponent, { data, width: '400px' });
    ref.afterClosed().subscribe(confirmado => {
      if (confirmado) {
        this.fichasService.remover(this.data.sistema.idSistema!, num).subscribe({
          next: () => {
            this.snackBar.open('Template removido com sucesso!', 'OK', { duration: 3000 });
            this.carregarTemplates();
          }
        });
      }
    });
  }
}
