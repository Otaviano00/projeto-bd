import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Monstro } from '../../../core';

export interface MonstroDialogData {
  monstro?: Monstro;
}

@Component({
  selector: 'app-monstro-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule
  ],
  template: `
    <h2 mat-dialog-title class="dialog-title">
      <mat-icon color="primary">pest_control</mat-icon>
      {{ data?.monstro ? 'Editar Monstro' : 'Novo Monstro / Criatura' }}
    </h2>

    <mat-dialog-content class="dialog-body">
      <form [formGroup]="form">
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Nome da Criatura</mat-label>
          <input matInput formControlName="nome" placeholder="Ex: Dragão Vermelho Jovem, Beholder, Goblin..." />
          <mat-icon matSuffix>warning</mat-icon>
          @if (form.get('nome')?.hasError('required')) {
            <mat-error>O nome da criatura é obrigatório</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Descrição / Características / Perigo</mat-label>
          <textarea
            matInput
            rows="3"
            formControlName="descricao"
            placeholder="Aparência, fraquezas, ataques característicos ou nível de ameaça..."
          ></textarea>
          @if (form.get('descricao')?.hasError('required')) {
            <mat-error>A descrição do monstro é obrigatória</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>História / Ecologia / Habitat</mat-label>
          <textarea
            matInput
            rows="4"
            formControlName="historia"
            placeholder="Origem, tocas, comportamento de caça ou lendas..."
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
      min-width: 420px;
      padding-top: 0.5rem;
    }
    .full-width {
      width: 100%;
      margin-bottom: 0.5rem;
    }
  `]
})
export class MonstroDialogComponent implements OnInit {
  readonly dialogRef = inject(MatDialogRef<MonstroDialogComponent>);
  readonly data = inject<MonstroDialogData>(MAT_DIALOG_DATA);
  private readonly fb = inject(FormBuilder);

  form!: FormGroup;

  ngOnInit(): void {
    this.form = this.fb.group({
      nome: [this.data?.monstro?.nome ?? '', [Validators.required, Validators.maxLength(120)]],
      descricao: [this.data?.monstro?.descricao ?? '', [Validators.required]],
      historia: [this.data?.monstro?.historia ?? '']
    });
  }

  salvar(): void {
    if (this.form.invalid) return;
    this.dialogRef.close(this.form.value);
  }
}
