import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';

export interface FileUploadDialogData {
  titulo: string;
  subtitulo?: string;
  accept?: string; // ex: 'image/*' ou 'application/pdf,image/*'
  icone?: string;
}

@Component({
  selector: 'app-file-upload-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, MatIconModule, MatProgressBarModule],
  template: `
    <h2 mat-dialog-title class="dialog-title">
      <mat-icon color="primary">{{ data.icone || 'upload_file' }}</mat-icon>
      {{ data.titulo }}
    </h2>

    <mat-dialog-content class="dialog-body">
      @if (data.subtitulo) {
        <p class="subtitle">{{ data.subtitulo }}</p>
      }

      <div
        class="drop-zone"
        [class.has-file]="!!arquivoSelecionado"
        (click)="fileInput.click()"
      >
        <input
          #fileInput
          type="file"
          [accept]="data.accept || '*/*'"
          (change)="onFileChange($event)"
          style="display: none;"
        />

        @if (!arquivoSelecionado) {
          <mat-icon class="upload-icon">cloud_upload</mat-icon>
          <p class="drop-text">Clique para selecionar um arquivo</p>
          <span class="hint-text">Formatos aceitos: {{ data.accept || 'PNG, JPG, PDF...' }}</span>
        } @else {
          @if (previewUrl) {
            <img [src]="previewUrl" alt="Preview" class="preview-img" />
          } @else {
            <mat-icon class="file-icon">description</mat-icon>
          }
          <p class="file-name">{{ arquivoSelecionado.name }}</p>
          <span class="file-size">{{ (arquivoSelecionado.size / 1024).toFixed(1) }} KB</span>
        }
      </div>
    </mat-dialog-content>

    <mat-dialog-actions align="end">
      <button mat-button (click)="dialogRef.close()">Cancelar</button>
      <button
        mat-flat-button
        color="primary"
        [disabled]="!arquivoSelecionado"
        (click)="confirmar()"
      >
        Enviar Arquivo
      </button>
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
      font-size: 0.9rem;
      margin-top: 0;
    }
    .drop-zone {
      border: 2px dashed #ccc;
      border-radius: 8px;
      padding: 2rem 1rem;
      text-align: center;
      cursor: pointer;
      background: #faf9f7;
      transition: all 0.2s ease;
      min-width: 380px;

      &:hover {
        border-color: #8c2a3e;
        background: #fdfaf5;
      }

      &.has-file {
        border-style: solid;
        border-color: #8c2a3e;
      }

      .upload-icon {
        font-size: 44px;
        width: 44px;
        height: 44px;
        color: #8c2a3e;
        margin-bottom: 0.5rem;
      }

      .file-icon {
        font-size: 40px;
        width: 40px;
        height: 40px;
        color: #555;
      }

      .preview-img {
        max-width: 140px;
        max-height: 140px;
        border-radius: 6px;
        object-fit: cover;
        margin-bottom: 0.5rem;
        box-shadow: 0 2px 6px rgba(0,0,0,0.15);
      }

      .drop-text {
        font-weight: 500;
        margin: 0.25rem 0;
        color: #333;
      }

      .file-name {
        font-weight: 600;
        color: #2a131a;
        margin: 0.25rem 0 0 0;
        word-break: break-all;
      }

      .hint-text, .file-size {
        font-size: 0.8rem;
        color: #888;
      }
    }
  `]
})
export class FileUploadDialogComponent {
  readonly dialogRef = inject(MatDialogRef<FileUploadDialogComponent>);
  readonly data = inject<FileUploadDialogData>(MAT_DIALOG_DATA);

  arquivoSelecionado: File | null = null;
  previewUrl: string | null = null;

  onFileChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.arquivoSelecionado = input.files[0];

      if (this.arquivoSelecionado.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = () => this.previewUrl = reader.result as string;
        reader.readAsDataURL(this.arquivoSelecionado);
      } else {
        this.previewUrl = null;
      }
    }
  }

  confirmar(): void {
    if (this.arquivoSelecionado) {
      this.dialogRef.close(this.arquivoSelecionado);
    }
  }
}
