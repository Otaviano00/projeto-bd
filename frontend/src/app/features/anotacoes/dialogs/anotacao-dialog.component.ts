import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Anotacao, Visibilidade } from '../../../core';

export interface AnotacaoDialogData {
  anotacao?: Anotacao;
}

@Component({
  selector: 'app-anotacao-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule
  ],
  template: `
    <h2 mat-dialog-title class="dialog-title">
      <mat-icon color="primary">edit_note</mat-icon>
      {{ data?.anotacao ? 'Editar Anotação #' + data.anotacao?.id?.numeroAnotacao : 'Nova Anotação no Diário' }}
    </h2>

    <mat-dialog-content class="dialog-body">
      <form [formGroup]="form">
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Título da Anotação</mat-label>
          <input matInput formControlName="titulo" placeholder="Ex: Pistas sobre o culto das sombras" />
          <mat-icon matSuffix>title</mat-icon>
          @if (form.get('titulo')?.hasError('required')) {
            <mat-error>O título é obrigatório</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Visibilidade</mat-label>
          <mat-select formControlName="visibilidade">
            <mat-option value="PRIVADA">PRIVADA (Apenas você visualiza)</mat-option>
            <mat-option value="PUBLICO">PÚBLICO (Visível para o grupo)</mat-option>
          </mat-select>
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Conteúdo da Anotação</mat-label>
          <textarea
            matInput
            rows="7"
            formControlName="conteudo"
            placeholder="Escreva suas impressões, segredos, mapas mentais, diário de bordo..."
          ></textarea>
        </mat-form-field>
      </form>
    </mat-dialog-content>

    <mat-dialog-actions align="end">
      <button mat-button (click)="dialogRef.close()">Cancelar</button>
      <button
        mat-flat-button
        color="primary"
        [disabled]="form.invalid"
        (click)="salvar()"
      >
        Salvar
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
      min-width: 440px;
      padding-top: 0.5rem;
    }
    .full-width {
      width: 100%;
      margin-bottom: 0.5rem;
    }
  `]
})
export class AnotacaoDialogComponent implements OnInit {
  readonly dialogRef = inject(MatDialogRef<AnotacaoDialogComponent>);
  readonly data = inject<AnotacaoDialogData>(MAT_DIALOG_DATA);
  private readonly fb = inject(FormBuilder);

  form!: FormGroup;

  ngOnInit(): void {
    this.form = this.fb.group({
      titulo: [this.data?.anotacao?.titulo ?? '', [Validators.required, Validators.maxLength(150)]],
      visibilidade: [this.data?.anotacao?.visibilidade ?? 'PRIVADA', [Validators.required]],
      conteudo: [this.data?.anotacao?.conteudo ?? '']
    });
  }

  salvar(): void {
    if (this.form.invalid) return;
    this.dialogRef.close(this.form.value);
  }
}
