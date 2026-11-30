import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import {
  Personagem,
  PersonagemService,
  StatusPersonagem,
  UserContextService,
  Usuario
} from '../../../core';

@Component({
  selector: 'app-personagem-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './personagem-form.component.html',
  styleUrl: './personagem-form.component.scss'
})
export class PersonagemFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly personagemService = inject(PersonagemService);
  readonly userContext = inject(UserContextService);
  private readonly snackBar = inject(MatSnackBar);

  form!: FormGroup;
  modoEdicao = false;
  idPersonagem?: number;
  salvando = false;
  carregando = true;

  ngOnInit(): void {
    this.construirFormulario();
    this.carregarDados();
  }

  private construirFormulario(): void {
    this.form = this.fb.group({
      nome: ['', [Validators.required, Validators.maxLength(120)]],
      idUsuario: [this.userContext.currentUserId() ?? '', [Validators.required]],
      status: ['ATIVO', [Validators.required]]
    });
  }

  private carregarDados(): void {
    this.carregando = true;

    const paramId = this.route.snapshot.paramMap.get('id');
    if (paramId) {
      this.modoEdicao = true;
      this.idPersonagem = +paramId;

      this.personagemService.buscarPorId(this.idPersonagem).subscribe({
        next: (p) => {
          const idDono = (p.usuario as Usuario)?.idUsuario ?? (p.usuario as { idUsuario: number })?.idUsuario;
          if (idDono !== this.userContext.currentUserId()) {
            void this.router.navigate(['/personagens', this.idPersonagem]);
            return;
          }

          this.form.patchValue({
            nome: p.nome,
            idUsuario: idDono,
            status: p.status ?? 'ATIVO'
          });
          this.carregando = false;
        },
        error: () => {
          this.carregando = false;
          this.router.navigate(['/personagens']);
        }
      });
    } else {
      this.carregando = false;
    }
  }

  salvar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.salvando = true;
    const v = this.form.value;

    const payload: Personagem = {
      nome: v.nome,
      usuario: { idUsuario: this.userContext.currentUserId()! },
      status: v.status as StatusPersonagem
    };

    if (this.modoEdicao && this.idPersonagem) {
      this.personagemService.atualizar(this.idPersonagem, payload).subscribe({
        next: (atualizado) => {
          this.snackBar.open('Personagem atualizado com sucesso!', 'OK', { duration: 3000 });
          this.router.navigate(['/personagens', atualizado.idPersonagem]);
        },
        error: () => this.salvando = false
      });
    } else {
      this.personagemService.criar(payload).subscribe({
        next: (criado) => {
          this.snackBar.open('Personagem criado com sucesso!', 'OK', { duration: 3000 });
          const retorno = this.route.snapshot.queryParamMap.get('returnUrl');
          if (retorno?.startsWith('/')) {
            void this.router.navigateByUrl(retorno);
          } else {
            void this.router.navigate(['/personagens', criado.idPersonagem]);
          }
        },
        error: () => this.salvando = false
      });
    }
  }
}
