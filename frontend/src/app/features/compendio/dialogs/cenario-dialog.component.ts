import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Cenario } from '../../../core';

export interface CenarioDialogData {
  cenario?: Cenario;
}

@Component({
  selector: 'app-cenario-dialog',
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
      <mat-icon color="primary">place</mat-icon>
      {{ data?.cenario ? 'Editar Cenário' : 'Novo Local / Cenário' }}
    </h2>

    <mat-dialog-content class="dialog-body">
      <form [formGroup]="form">
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Nome do Local / Cenário</mat-label>
          <input matInput formControlName="nome" placeholder="Ex: Ruínas de Thassilon, Taverna do Javali..." />
          <mat-icon matSuffix>map</mat-icon>
          @if (form.get('nome')?.hasError('required')) {
            <mat-error>O nome do cenário é obrigatório</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Descrição do Ambiente e Geografia</mat-label>
          <textarea
            matInput
            rows="5"
            formControlName="descricao"
            placeholder="Clima, perigos ambientais, arquitetura, pontos de interesse e iluminação..."
          ></textarea>
          @if (form.get('descricao')?.hasError('required')) {
            <mat-error>A descrição do cenário é obrigatória</mat-error>
          }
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
export class CenarioDialogComponent implements OnInit {
  readonly dialogRef = inject(MatDialogRef<CenarioDialogComponent>);
  readonly data = inject<CenarioDialogData>(MAT_DIALOG_DATA);
  private readonly fb = inject(FormBuilder);

  form!: FormGroup;

  ngOnInit(): void {
    this.form = this.fb.group({
      nome: [this.data?.cenario?.nome ?? '', [Validators.required, Validators.maxLength(120)]],
      descricao: [this.data?.cenario?.descricao ?? '', [Validators.required]]
    });
  }

  salvar(): void {
    if (this.form.invalid) return;
    this.dialogRef.close(this.form.value);
  }
}
