import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Item, Personagem } from '../../../core';

export interface TransferirItemDialogData {
  idOrigem: number;
  nomeOrigem: string;
  item: Item;
  outrosPersonagens: Personagem[];
}

@Component({
  selector: 'app-transferir-item-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatSelectModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule
  ],
  template: `
    <h2 mat-dialog-title class="dialog-title">
      <mat-icon color="primary">swap_horiz</mat-icon>
      Transferir Item
    </h2>

    <mat-dialog-content class="dialog-body">
      <div class="info-box">
        <p><strong>Item:</strong> {{ data.item.nome }}</p>
        <p><strong>De:</strong> {{ data.nomeOrigem }}</p>
        <span class="db-note">
          <mat-icon class="db-icon">lock</mat-icon>
          Operação transacional no banco: trava a linha de saldo (FOR UPDATE), debita a origem e credita o destino com garantia ACID.
        </span>
      </div>

      <form [formGroup]="form">
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Destinatário (Personagem)</mat-label>
          <mat-select formControlName="para">
            @for (p of data.outrosPersonagens; track p.idPersonagem) {
              <mat-option [value]="p.idPersonagem">
                {{ p.nome }} (ID: #{{ p.idPersonagem }})
              </mat-option>
            }
          </mat-select>
          @if (form.get('para')?.hasError('required')) {
            <mat-error>Selecione o personagem que receberá o item</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Quantidade a Transferir</mat-label>
          <input matInput type="number" formControlName="quantidade" min="1" />
          <mat-icon matSuffix>pin</mat-icon>
          @if (form.get('quantidade')?.hasError('min')) {
            <mat-error>Transfira no mínimo 1 unidade</mat-error>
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
        (click)="confirmar()"
      >
        Transferir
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
      min-width: 400px;
    }
    .info-box {
      background: #fbf9f4;
      border: 1px solid #eee5d8;
      border-radius: 8px;
      padding: 0.75rem 1rem;
      margin-bottom: 1rem;

      p {
        margin: 0.2rem 0;
        font-size: 0.95rem;
        color: #333;
      }

      .db-note {
        display: flex;
        align-items: center;
        gap: 0.35rem;
        font-size: 0.8rem;
        color: #777;
        margin-top: 0.5rem;
        line-height: 1.35;

        .db-icon {
          font-size: 16px;
          width: 16px;
          height: 16px;
          color: #8c2a3e;
        }
      }
    }
    .full-width {
      width: 100%;
      margin-bottom: 0.5rem;
    }
  `]
})
export class TransferirItemDialogComponent implements OnInit {
  readonly dialogRef = inject(MatDialogRef<TransferirItemDialogComponent>);
  readonly data = inject<TransferirItemDialogData>(MAT_DIALOG_DATA);
  private readonly fb = inject(FormBuilder);

  form!: FormGroup;

  ngOnInit(): void {
    this.form = this.fb.group({
      para: ['', [Validators.required]],
      quantidade: [1, [Validators.required, Validators.min(1)]]
    });
  }

  confirmar(): void {
    if (this.form.invalid) return;
    this.dialogRef.close({
      para: +this.form.value.para,
      quantidade: +this.form.value.quantidade
    });
  }
}
