import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { NPC, NpcService, StatusCampanhaNPC } from '../../../core';

export interface AssociarNpcDialogData {
  npcsJaVinculadosIds: number[];
}

@Component({
  selector: 'app-associar-npc-dialog',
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
      <mat-icon color="primary">person_add</mat-icon>
      Vincular NPC à Campanha
    </h2>

    <mat-dialog-content class="dialog-body">
      <mat-form-field appearance="outline" class="full-width">
        <mat-label>Selecione o NPC</mat-label>
        <mat-select [(ngModel)]="idNpcSelecionado">
          @for (npc of npcsDisponiveis; track npc.idNpc) {
            <mat-option [value]="npc.idNpc">
              {{ npc.nome }} - {{ npc.descricao }}
            </mat-option>
          }
        </mat-select>
      </mat-form-field>

      <mat-form-field appearance="outline" class="full-width">
        <mat-label>Status na Campanha</mat-label>
        <mat-select [(ngModel)]="statusSelecionado">
          <mat-option value="ATIVO">ATIVO</mat-option>
          <mat-option value="INATIVO">INATIVO</mat-option>
        </mat-select>
      </mat-form-field>
    </mat-dialog-content>

    <mat-dialog-actions align="end">
      <button mat-button (click)="dialogRef.close()">Cancelar</button>
      <button
        mat-flat-button
        color="primary"
        [disabled]="!idNpcSelecionado"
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
      margin-bottom: 0.5rem;
    }
  `]
})
export class AssociarNpcDialogComponent implements OnInit {
  readonly dialogRef = inject(MatDialogRef<AssociarNpcDialogComponent>);
  readonly data = inject<AssociarNpcDialogData>(MAT_DIALOG_DATA);
  private readonly npcService = inject(NpcService);

  todosNpcs: NPC[] = [];
  idNpcSelecionado?: number;
  statusSelecionado: StatusCampanhaNPC = 'ATIVO';

  ngOnInit(): void {
    this.npcService.listar().subscribe(npcs => this.todosNpcs = npcs);
  }

  get npcsDisponiveis(): NPC[] {
    const ignorar = new Set(this.data.npcsJaVinculadosIds || []);
    return this.todosNpcs.filter(n => !ignorar.has(n.idNpc!));
  }

  confirmar(): void {
    if (this.idNpcSelecionado) {
      this.dialogRef.close({
        idNpc: this.idNpcSelecionado,
        status: this.statusSelecionado
      });
    }
  }
}
