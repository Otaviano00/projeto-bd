import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { NPC } from '../../../core';

export interface NPCDialogData {
  npc?: NPC;
}

@Component({
  selector: 'app-npc-dialog',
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
      <mat-icon color="primary">person</mat-icon>
      {{ data?.npc ? 'Editar NPC' : 'Novo NPC (Personagem do Mestre)' }}
    </h2>

    <mat-dialog-content class="dialog-body">
      <form [formGroup]="form">
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Nome do NPC</mat-label>
          <input matInput formControlName="nome" placeholder="Ex: Eldrin o Sábio, Taberneiro Barnaby..." />
          <mat-icon matSuffix>badge</mat-icon>
          @if (form.get('nome')?.hasError('required')) {
            <mat-error>O nome do NPC é obrigatório</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Descrição / Personalidade / Aparência</mat-label>
          <textarea
            matInput
            rows="3"
            formControlName="descricao"
            placeholder="Aparência física, trejeitos, motivações imediatas..."
          ></textarea>
          @if (form.get('descricao')?.hasError('required')) {
            <mat-error>A descrição do NPC é obrigatória</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>História / Segredos do Mestre</mat-label>
          <textarea
            matInput
            rows="4"
            formControlName="historia"
            placeholder="Passado, segredos, conexões com facções ou ganchos narrativos..."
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
export class NPCDialogComponent implements OnInit {
  readonly dialogRef = inject(MatDialogRef<NPCDialogComponent>);
  readonly data = inject<NPCDialogData>(MAT_DIALOG_DATA);
  private readonly fb = inject(FormBuilder);

  form!: FormGroup;

  ngOnInit(): void {
    this.form = this.fb.group({
      nome: [this.data?.npc?.nome ?? '', [Validators.required, Validators.maxLength(120)]],
      descricao: [this.data?.npc?.descricao ?? '', [Validators.required]],
      historia: [this.data?.npc?.historia ?? '']
    });
  }

  salvar(): void {
    if (this.form.invalid) return;
    this.dialogRef.close(this.form.value);
  }
}
