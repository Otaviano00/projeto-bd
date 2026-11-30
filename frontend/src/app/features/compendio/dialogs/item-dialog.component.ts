import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Item } from '../../../core';

export interface ItemDialogData {
  item?: Item;
}

@Component({
  selector: 'app-item-dialog',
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
      <mat-icon color="primary">shield</mat-icon>
      {{ data?.item ? 'Editar Item' : 'Novo Item' }}
    </h2>

    <mat-dialog-content class="dialog-body">
      <form [formGroup]="form">
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Nome do Item</mat-label>
          <input matInput formControlName="nome" placeholder="Ex: Espada Vorpal, Poção de Cura..." />
          <mat-icon matSuffix>title</mat-icon>
          @if (form.get('nome')?.hasError('required')) {
            <mat-error>O nome do item é obrigatório</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Descrição / Efeito Mecânico</mat-label>
          <textarea
            matInput
            rows="3"
            formControlName="descricao"
            placeholder="Efeitos, bônus, propriedades ou utilidade..."
          ></textarea>
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>História / Lore do Item</mat-label>
          <textarea
            matInput
            rows="4"
            formControlName="historia"
            placeholder="Origem, forja, lendas ou portadores anteriores..."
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
export class ItemDialogComponent implements OnInit {
  readonly dialogRef = inject(MatDialogRef<ItemDialogComponent>);
  readonly data = inject<ItemDialogData>(MAT_DIALOG_DATA);
  private readonly fb = inject(FormBuilder);

  form!: FormGroup;

  ngOnInit(): void {
    this.form = this.fb.group({
      nome: [this.data?.item?.nome ?? '', [Validators.required, Validators.maxLength(120)]],
      descricao: [this.data?.item?.descricao ?? ''],
      historia: [this.data?.item?.historia ?? '']
    });
  }

  salvar(): void {
    if (this.form.invalid) return;
    this.dialogRef.close(this.form.value);
  }
}
