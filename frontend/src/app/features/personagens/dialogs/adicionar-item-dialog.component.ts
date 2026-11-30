import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Item, ItemService } from '../../../core';

@Component({
  selector: 'app-adicionar-item-dialog',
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
      <mat-icon color="primary">backpack</mat-icon>
      Adicionar Item ao Inventário
    </h2>

    <mat-dialog-content class="dialog-body">
      <form [formGroup]="form">
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Selecione o Item</mat-label>
          <mat-select formControlName="idItem">
            @for (item of itens; track item.idItem) {
              <mat-option [value]="item.idItem">
                {{ item.nome }} @if (item.descricao) { - {{ item.descricao }} }
              </mat-option>
            }
          </mat-select>
          @if (form.get('idItem')?.hasError('required')) {
            <mat-error>Selecione um item</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Quantidade</mat-label>
          <input matInput type="number" formControlName="quantidade" min="1" />
          <mat-icon matSuffix>pin</mat-icon>
          @if (form.get('quantidade')?.hasError('min')) {
            <mat-error>A quantidade mínima é 1</mat-error>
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
        Adicionar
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
      padding-top: 0.5rem;
    }
    .full-width {
      width: 100%;
      margin-bottom: 0.5rem;
    }
  `]
})
export class AdicionarItemDialogComponent implements OnInit {
  readonly dialogRef = inject(MatDialogRef<AdicionarItemDialogComponent>);
  private readonly itemService = inject(ItemService);
  private readonly fb = inject(FormBuilder);

  form!: FormGroup;
  itens: Item[] = [];

  ngOnInit(): void {
    this.form = this.fb.group({
      idItem: ['', [Validators.required]],
      quantidade: [1, [Validators.required, Validators.min(1)]]
    });

    this.itemService.listar().subscribe(lista => this.itens = lista);
  }

  salvar(): void {
    if (this.form.invalid) return;
    this.dialogRef.close(this.form.value);
  }
}
