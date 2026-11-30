import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Sistema, SistemaService } from '../../../core';

export interface VincularSistemaDialogData {
  sistemasJaVinculadosIds: number[];
}

@Component({
  selector: 'app-vincular-sistema-dialog',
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
      <mat-icon color="primary">casino</mat-icon>
      Vincular Sistema de Regras
    </h2>

    <mat-dialog-content class="dialog-body">
      <p class="desc">
        Ao vincular a um sistema de regras (ex: D&D 5e, Tormenta20), você poderá anexar o arquivo PDF/imagem da ficha deste personagem neste sistema.
      </p>

      <mat-form-field appearance="outline" class="full-width">
        <mat-label>Selecione o Sistema</mat-label>
        <mat-select [(ngModel)]="idSistemaSelecionado">
          @for (s of sistemasDisponiveis; track s.idSistema) {
            <mat-option [value]="s.idSistema">
              {{ s.nome }} @if (s.edicao) { ({{ s.edicao }}) }
            </mat-option>
          }
        </mat-select>
      </mat-form-field>
    </mat-dialog-content>

    <mat-dialog-actions align="end">
      <button mat-button (click)="dialogRef.close()">Cancelar</button>
      <button
        mat-flat-button
        color="primary"
        [disabled]="!idSistemaSelecionado"
        (click)="confirmar()"
      >
        Vincular
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    .dialog-title {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    .dialog-body {
      min-width: 380px;
    }
    .desc {
      font-size: 0.9rem;
      color: #666;
      line-height: 1.45;
      margin-top: 0;
    }
    .full-width {
      width: 100%;
    }
  `]
})
export class VincularSistemaDialogComponent implements OnInit {
  readonly dialogRef = inject(MatDialogRef<VincularSistemaDialogComponent>);
  readonly data = inject<VincularSistemaDialogData>(MAT_DIALOG_DATA);
  private readonly sistemaService = inject(SistemaService);

  todosSistemas: Sistema[] = [];
  idSistemaSelecionado?: number;

  ngOnInit(): void {
    this.sistemaService.listar().subscribe(s => this.todosSistemas = s);
  }

  get sistemasDisponiveis(): Sistema[] {
    const ignorar = new Set(this.data.sistemasJaVinculadosIds || []);
    return this.todosSistemas.filter(s => !ignorar.has(s.idSistema!));
  }

  confirmar(): void {
    if (this.idSistemaSelecionado) {
      this.dialogRef.close(this.idSistemaSelecionado);
    }
  }
}
