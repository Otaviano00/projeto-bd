import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Cenario, CenarioService } from '../../../core';

export interface AssociarCenarioDialogData {
  cenariosJaVinculadosIds: number[];
}

@Component({
  selector: 'app-associar-cenario-dialog',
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
      <mat-icon color="primary">map</mat-icon>
      Vincular Cenário à Campanha
    </h2>

    <mat-dialog-content class="dialog-body">
      <mat-form-field appearance="outline" class="full-width">
        <mat-label>Selecione o Local / Cenário</mat-label>
        <mat-select [(ngModel)]="idCenarioSelecionado">
          @for (c of cenariosDisponiveis; track c.idCenario) {
            <mat-option [value]="c.idCenario">
              {{ c.nome }} - {{ c.descricao }}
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
        [disabled]="!idCenarioSelecionado"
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
      padding-top: 0.5rem;
    }
    .full-width {
      width: 100%;
    }
  `]
})
export class AssociarCenarioDialogComponent implements OnInit {
  readonly dialogRef = inject(MatDialogRef<AssociarCenarioDialogComponent>);
  readonly data = inject<AssociarCenarioDialogData>(MAT_DIALOG_DATA);
  private readonly cenarioService = inject(CenarioService);

  todosCenarios: Cenario[] = [];
  idCenarioSelecionado?: number;

  ngOnInit(): void {
    this.cenarioService.listar().subscribe(c => this.todosCenarios = c);
  }

  get cenariosDisponiveis(): Cenario[] {
    const ignorar = new Set(this.data.cenariosJaVinculadosIds || []);
    return this.todosCenarios.filter(c => !ignorar.has(c.idCenario!));
  }

  confirmar(): void {
    if (this.idCenarioSelecionado) {
      this.dialogRef.close(this.idCenarioSelecionado);
    }
  }
}
