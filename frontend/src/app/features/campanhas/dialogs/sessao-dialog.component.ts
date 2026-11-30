import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Sessao } from '../../../core';

export interface SessaoDialogData {
  idCampanha: number;
  sessao?: Sessao;
}

@Component({
  selector: 'app-sessao-dialog',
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
      <mat-icon color="primary">history_edu</mat-icon>
      {{ data.sessao ? 'Editar Sessão #' + data.sessao.id?.numeroSessao : 'Nova Sessão de Jogo' }}
    </h2>

    <mat-dialog-content class="dialog-body">
      <form [formGroup]="form">
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Data e Hora do Encontro</mat-label>
          <input matInput type="datetime-local" formControlName="dataHora" />
          <mat-icon matSuffix>event</mat-icon>
          @if (form.get('dataHora')?.hasError('required')) {
            <mat-error>Data e hora são obrigatórias</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Resumo Narrativo da Sessão</mat-label>
          <textarea
            matInput
            rows="6"
            formControlName="resumoNarrativo"
            placeholder="Registre os acontecimentos, combates, descobertas e decisões tomadas pelo grupo..."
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
        Salvar Sessão
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    .dialog-title {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 1.35rem;
    }
    .dialog-body {
      padding-top: 1rem;
      min-width: 420px;
    }
    .full-width {
      width: 100%;
      margin-bottom: 0.5rem;
    }
  `]
})
export class SessaoDialogComponent implements OnInit {
  readonly dialogRef = inject(MatDialogRef<SessaoDialogComponent>);
  readonly data = inject<SessaoDialogData>(MAT_DIALOG_DATA);
  private readonly fb = inject(FormBuilder);

  form!: FormGroup;

  ngOnInit(): void {
    let dataHoraFormatada = '';
    if (this.data.sessao?.dataHora) {
      // Converte "2026-11-29T15:30:00" para "2026-11-29T15:30"
      dataHoraFormatada = this.data.sessao.dataHora.substring(0, 16);
    } else {
      // Default agora em formato YYYY-MM-DDTHH:mm
      const now = new Date();
      now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
      dataHoraFormatada = now.toISOString().slice(0, 16);
    }

    this.form = this.fb.group({
      dataHora: [dataHoraFormatada, [Validators.required]],
      resumoNarrativo: [this.data.sessao?.resumoNarrativo ?? '']
    });
  }

  salvar(): void {
    if (this.form.invalid) return;

    const v = this.form.value;
    const resultado: Partial<Sessao> = {
      dataHora: v.dataHora.length === 16 ? `${v.dataHora}:00` : v.dataHora,
      resumoNarrativo: v.resumoNarrativo
    };

    this.dialogRef.close(resultado);
  }
}
