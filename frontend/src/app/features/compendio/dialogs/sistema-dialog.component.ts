import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Sistema } from '../../../core';

export interface SistemaDialogData {
  sistema?: Sistema;
}

@Component({
  selector: 'app-sistema-dialog',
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
      <mat-icon color="primary">casino</mat-icon>
      {{ data?.sistema ? 'Editar Sistema de Regras' : 'Novo Sistema de Regras' }}
    </h2>

    <mat-dialog-content class="dialog-body">
      <form [formGroup]="form">
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Nome do Sistema</mat-label>
          <input matInput formControlName="nome" placeholder="Ex: Dungeons & Dragons, Tormenta20..." />
          <mat-icon matSuffix>casino</mat-icon>
          @if (form.get('nome')?.hasError('required')) {
            <mat-error>O nome do sistema é obrigatório</mat-error>
          }
        </mat-form-field>

        <div class="two-cols">
          <mat-form-field appearance="outline" class="col-field">
            <mat-label>Editora</mat-label>
            <input matInput formControlName="editora" placeholder="Ex: Wizards of the Coast, Jambô..." />
          </mat-form-field>

          <mat-form-field appearance="outline" class="col-field">
            <mat-label>Edição</mat-label>
            <input matInput formControlName="edicao" placeholder="Ex: 5e, Jogo do Ano, 2e..." />
          </mat-form-field>
        </div>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Livro de Regras Principal</mat-label>
          <input matInput formControlName="livroRegras" placeholder="Ex: Livro do Jogador 5e" />
          <mat-icon matSuffix>menu_book</mat-icon>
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
        Salvar Sistema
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
    .two-cols {
      display: flex;
      gap: 1rem;
      .col-field {
        flex: 1;
      }
    }
  `]
})
export class SistemaDialogComponent implements OnInit {
  readonly dialogRef = inject(MatDialogRef<SistemaDialogComponent>);
  readonly data = inject<SistemaDialogData>(MAT_DIALOG_DATA);
  private readonly fb = inject(FormBuilder);

  form!: FormGroup;

  ngOnInit(): void {
    this.form = this.fb.group({
      nome: [this.data?.sistema?.nome ?? '', [Validators.required, Validators.maxLength(120)]],
      editora: [this.data?.sistema?.editora ?? '', [Validators.maxLength(120)]],
      edicao: [this.data?.sistema?.edicao ?? '', [Validators.maxLength(80)]],
      livroRegras: [this.data?.sistema?.livroRegras ?? '', [Validators.maxLength(255)]]
    });
  }

  salvar(): void {
    if (this.form.invalid) return;
    this.dialogRef.close(this.form.value);
  }
}
