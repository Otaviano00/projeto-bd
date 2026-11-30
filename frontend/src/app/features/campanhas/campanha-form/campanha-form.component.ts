import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import {
  Campanha,
  CampanhaCompletaRequest,
  CampanhaService,
  Cenario,
  CenarioService,
  NPC,
  NpcService,
  Sistema,
  SistemaService,
  StatusCampanha,
  UserContextService,
  Usuario,
  UsuarioService
} from '../../../core';

@Component({
  selector: 'app-campanha-form',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatCheckboxModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './campanha-form.component.html',
  styleUrl: './campanha-form.component.scss'
})
export class CampanhaFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly campanhaService = inject(CampanhaService);
  private readonly usuarioService = inject(UsuarioService);
  private readonly sistemaService = inject(SistemaService);
  private readonly npcService = inject(NpcService);
  private readonly cenarioService = inject(CenarioService);
  readonly userContext = inject(UserContextService);
  private readonly snackBar = inject(MatSnackBar);

  form!: FormGroup;
  modoEdicao = false;
  idCampanha?: number;
  salvando = false;
  carregandoDados = true;

  usuarios: Usuario[] = [];
  sistemas: Sistema[] = [];
  todosNpcs: NPC[] = [];
  todosCenarios: Cenario[] = [];

  criacaoCompleta = false;

  ngOnInit(): void {
    this.construirFormulario();
    this.carregarDependencias();
  }

  private construirFormulario(): void {
    this.form = this.fb.group({
      nome: ['', [Validators.required, Validators.maxLength(150)]],
      idMestre: [this.userContext.currentUserId() ?? '', [Validators.required]],
      idSistema: ['', [Validators.required]],
      status: ['ATIVA', [Validators.required]],
      descricao: [''],
      historia: [''],
      idsNpcs: [[]],
      idsCenarios: [[]]
    });
  }

  private carregarDependencias(): void {
    this.carregandoDados = true;

    // Carrega usuários, sistemas, npcs e cenários para os selects
    this.usuarioService.listar().subscribe(u => this.usuarios = u);
    this.sistemaService.listar().subscribe(s => this.sistemas = s);
    this.npcService.listar().subscribe(n => this.todosNpcs = n);
    this.cenarioService.listar().subscribe(c => this.todosCenarios = c);

    const paramId = this.route.snapshot.paramMap.get('id');
    if (paramId) {
      this.modoEdicao = true;
      this.idCampanha = +paramId;
      this.campanhaService.buscarPorId(this.idCampanha).subscribe({
        next: (campanha) => {
          const idMestre = (campanha.mestre as Usuario)?.idUsuario ??
            (campanha.mestre as { idUsuario: number })?.idUsuario;
          if (idMestre !== this.userContext.currentUserId()) {
            void this.router.navigate(['/campanhas', this.idCampanha]);
            return;
          }

          this.form.patchValue({
            nome: campanha.nome,
            idMestre,
            idSistema: (campanha.sistema as Sistema)?.idSistema ?? (campanha.sistema as { idSistema: number })?.idSistema,
            status: campanha.status ?? 'ATIVA',
            descricao: campanha.descricao ?? '',
            historia: campanha.historia ?? ''
          });
          this.carregandoDados = false;
        },
        error: () => {
          this.carregandoDados = false;
          this.router.navigate(['/campanhas']);
        }
      });
    } else {
      this.carregandoDados = false;
    }
  }

  salvar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.salvando = true;
    const v = this.form.value;

    const payloadCampanha: Campanha = {
      nome: v.nome,
      mestre: { idUsuario: this.userContext.currentUserId()! },
      sistema: { idSistema: +v.idSistema },
      descricao: v.descricao,
      historia: v.historia,
      status: v.status as StatusCampanha
    };

    if (this.modoEdicao && this.idCampanha) {
      this.campanhaService.atualizar(this.idCampanha, payloadCampanha).subscribe({
        next: (atualizada) => {
          this.snackBar.open('Campanha atualizada com sucesso!', 'OK', { duration: 3000 });
          this.router.navigate(['/campanhas', atualizada.idCampanha]);
        },
        error: () => this.salvando = false
      });
    } else {
      // Modo Criação: Simples ou Completa (com NPCs e Cenários)
      if (this.criacaoCompleta && (v.idsNpcs?.length > 0 || v.idsCenarios?.length > 0)) {
        const pedidoCompleto: CampanhaCompletaRequest = {
          campanha: payloadCampanha,
          idsNpcs: v.idsNpcs,
          idsCenarios: v.idsCenarios
        };

        this.campanhaService.criarCompleta(pedidoCompleto).subscribe({
          next: (criada) => {
            this.snackBar.open('Campanha completa criada com sucesso!', 'OK', { duration: 3000 });
            this.router.navigate(['/campanhas', criada.idCampanha]);
          },
          error: () => this.salvando = false
        });
      } else {
        this.campanhaService.criar(payloadCampanha).subscribe({
          next: (criada) => {
            this.snackBar.open('Campanha criada com sucesso!', 'OK', { duration: 3000 });
            this.router.navigate(['/campanhas', criada.idCampanha]);
          },
          error: () => this.salvando = false
        });
      }
    }
  }
}
