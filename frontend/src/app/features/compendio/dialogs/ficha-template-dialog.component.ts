import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { FichasTemplate, Sistema, TipoFicha } from '../../../core';

export interface FichaTemplateDialogData {
  sistema: Sistema;
  template?: FichasTemplate;
}

@Component({
  selector: 'app-ficha-template-dialog',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule
  ],
  template: `
    <h2 mat-dialog-title class="dialog-title">
      <mat-icon color="primary">upload_file</mat-icon>
      {{ data.template ? 'Editar Modelo de Ficha' : 'Novo Modelo de Ficha (Template)' }}
    </h2>

    <mat-dialog-content class="dialog-body">
      <p class="subtitle">Sistema: <strong>{{ data.sistema.nome }}</strong></p>

      <mat-form-field appearance="outline" class="full-width">
        <mat-label>Tipo da Ficha</mat-label>
        <mat-select [(ngModel)]="tipoSelecionado">
          <mat-option value="PERSONAGEM">Ficha de Personagem</mat-option>
          <mat-option value="NPC">Ficha de NPC</mat-option>
          <mat-option value="MONSTRO">Ficha de Monstro</mat-option>
          <mat-option value="ITEM">Ficha de Item</mat-option>
        </mat-select>
      </mat-form-field>

      <div
        class="file-drop"
        [class.selected]="!!arquivoSelecionado"
        [class.dragging]="arrastando"
        (click)="fileInput.click()"
        (dragenter)="aoArrastar($event)"
        (dragover)="aoArrastar($event)"
        (dragleave)="aoSair($event)"
        (drop)="aoSoltar($event)"
      >
        <input
          #fileInput
          type="file"
          accept="application/pdf,image/*"
          (change)="onFileChange($event)"
          style="display: none;"
        />
        @if (!arquivoSelecionado) {
          <mat-icon class="drop-icon">cloud_upload</mat-icon>
          <p>
            {{ data.template ? 'Clique ou arraste para substituir o arquivo atual (opcional)' : 'Clique ou arraste a ficha (PDF ou imagem)' }}
          </p>
          <span>Armazenado como MEDIUMBLOB no MySQL</span>
        } @else {
          <mat-icon class="drop-icon ok">check_circle</mat-icon>
          <p class="file-name">{{ arquivoSelecionado.name }}</p>
          <span>{{ (arquivoSelecionado.size / 1024).toFixed(1) }} KB</span>
        }
      </div>
    </mat-dialog-content>

    <mat-dialog-actions align="end">
      <button mat-button (click)="dialogRef.close()">Cancelar</button>
      <button
        mat-flat-button
        color="primary"
        [disabled]="!!erro || !tipoSelecionado || (!data.template && !arquivoSelecionado)"
        (click)="salvar()"
      >
        {{ data.template ? 'Salvar Alterações' : 'Cadastrar Template' }}
      </button>
      @if (erro) {
        <span class="file-error">{{ erro }}</span>
      }
    </mat-dialog-actions>
  `,
  styles: [`
    .dialog-title {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    .subtitle {
      color: #666;
      margin-top: 0;
      margin-bottom: 1rem;
    }
    .dialog-body {
      min-width: 400px;
    }
    .full-width {
      width: 100%;
      margin-bottom: 0.5rem;
    }
    .file-drop {
      border: 2px dashed #ccc;
      border-radius: 8px;
      padding: 1.5rem;
      text-align: center;
      cursor: pointer;
      background: #faf9f7;
      margin-top: 0.5rem;
      transition: all 0.2s ease;

      &:hover {
        border-color: #8c2a3e;
        background: #fcf8f4;
      }
      &.selected {
        border-style: solid;
        border-color: #2e7d32;
        background: #f1f8e9;
      }
      &.dragging {
        border-color: #2e7d32;
        background: #f1f8e9;
      }

      .drop-icon {
        font-size: 36px;
        width: 36px;
        height: 36px;
        color: #8c2a3e;
        margin-bottom: 0.25rem;
        &.ok {
          color: #2e7d32;
        }
      }
      .file-error {
        display: block;
        margin: 0.8rem auto 0 0;
        color: #b3261e;
      }

      p {
        margin: 0.25rem 0;
        font-weight: 500;
        color: #333;
      }
      .file-name {
        word-break: break-all;
        color: #1b5e20;
      }
      span {
        font-size: 0.8rem;
        color: #888;
      }
    }
  `]
})
export class FichaTemplateDialogComponent {
  readonly dialogRef = inject(MatDialogRef<FichaTemplateDialogComponent>);
  readonly data = inject<FichaTemplateDialogData>(MAT_DIALOG_DATA);

  tipoSelecionado: TipoFicha = this.data.template?.tipo ?? 'PERSONAGEM';
  arquivoSelecionado: File | null = null;
  arrastando = false;
  erro = '';

  onFileChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files?.length) {
      this.selecionarArquivo(input.files[0]);
    }
  }

  aoArrastar(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.arrastando = true;
  }

  aoSair(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.arrastando = false;
  }

  aoSoltar(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.arrastando = false;
    const arquivo = event.dataTransfer?.files[0];
    if (arquivo) {
      this.selecionarArquivo(arquivo);
    }
  }

  private selecionarArquivo(arquivo: File): void {
    this.erro = '';
    const tiposAceitos = [
      'application/pdf',
      'image/png',
      'image/jpeg',
      'image/gif',
      'image/webp'
    ];
    if (!tiposAceitos.includes(arquivo.type)) {
      this.arquivoSelecionado = null;
      this.erro = 'Envie um PDF ou uma imagem.';
      return;
    }
    if (arquivo.size > 10 * 1024 * 1024) {
      this.arquivoSelecionado = null;
      this.erro = 'A ficha excede o limite de 10 MB.';
      return;
    }
    this.arquivoSelecionado = arquivo;
  }

  salvar(): void {
    if (!this.erro && this.tipoSelecionado && (this.data.template || this.arquivoSelecionado)) {
      this.dialogRef.close({
        tipo: this.tipoSelecionado,
        arquivo: this.arquivoSelecionado
      });
    }
  }
}
