import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

export interface FichaViewerDialogData {
  titulo: string;
  url: string;
  nomeArquivo?: string;
}

@Component({
  selector: 'app-ficha-viewer-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, MatIconModule],
  template: `
    <div class="dialog-header">
      <h2 mat-dialog-title class="dialog-title">
        <mat-icon color="primary">description</mat-icon>
        {{ data.titulo }}
      </h2>
      <div class="header-actions">
        <a mat-button [href]="data.url" target="_blank" download>
          <mat-icon>download</mat-icon>
          Baixar Arquivo
        </a>
        <button mat-icon-button (click)="dialogRef.close()">
          <mat-icon>close</mat-icon>
        </button>
      </div>
    </div>

    <mat-dialog-content class="dialog-body">
      <iframe
        [src]="safeUrl"
        class="file-frame"
        title="Visualizador de Ficha"
      ></iframe>
    </mat-dialog-content>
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
      font-size: 1.25rem;
    }
    .header-actions {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    .dialog-body {
      padding: 0;
      margin: 0;
      width: 75vw;
      height: 75vh;
      max-width: 950px;
      max-height: 800px;
    }
    .file-frame {
      width: 100%;
      height: 100%;
      border: none;
      background: #f5f5f5;
    }
  `]
})
export class FichaViewerDialogComponent implements OnInit {
  readonly dialogRef = inject(MatDialogRef<FichaViewerDialogComponent>);
  readonly data = inject<FichaViewerDialogData>(MAT_DIALOG_DATA);
  private readonly sanitizer = inject(DomSanitizer);

  safeUrl!: SafeResourceUrl;

  ngOnInit(): void {
    this.safeUrl = this.sanitizer.bypassSecurityTrustResourceUrl(this.data.url);
  }
}
