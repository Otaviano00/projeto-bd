import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatTabsModule } from '@angular/material/tabs';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { UserContextService, Usuario, UsuarioService } from '../../core';

const HASH_LOCAL = 'rpg-local-profile';

@Component({
  selector: 'app-acesso',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatTabsModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './acesso.component.html',
  styleUrl: './acesso.component.scss'
})
export class AcessoComponent {
  private readonly fb = inject(FormBuilder);
  private readonly usuarioService = inject(UsuarioService);
  private readonly userContext = inject(UserContextService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly formLogin = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email, Validators.maxLength(255)]]
  });

  readonly formCadastro = this.fb.nonNullable.group({
    nome: ['', [Validators.required, Validators.maxLength(120)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(255)]],
    dataNascimento: ['', [Validators.required]]
  });

  carregandoLogin = false;
  carregandoCadastro = false;
  erroLogin = '';
  erroCadastro = '';

  entrar(): void {
    if (this.formLogin.invalid || this.carregandoLogin) {
      this.formLogin.markAllAsTouched();
      return;
    }

    this.carregandoLogin = true;
    this.erroLogin = '';
    const email = this.formLogin.controls.email.value.trim().toLocaleLowerCase('pt-BR');

    this.usuarioService.listar().subscribe({
      next: (usuarios) => {
        const usuario = usuarios.find(
          (item) => item.email.toLocaleLowerCase('pt-BR') === email
        );

        if (!usuario) {
          this.erroLogin = 'Não encontramos uma conta com esse e-mail.';
          this.carregandoLogin = false;
          return;
        }

        this.concluirAcesso(usuario);
        this.carregandoLogin = false;
      },
      error: () => {
        this.erroLogin = 'Não foi possível consultar as contas. Tente novamente.';
        this.carregandoLogin = false;
      }
    });
  }

  cadastrar(): void {
    if (this.formCadastro.invalid || this.carregandoCadastro) {
      this.formCadastro.markAllAsTouched();
      return;
    }

    this.carregandoCadastro = true;
    this.erroCadastro = '';
    const dados = this.formCadastro.getRawValue();
    const usuario: Usuario = {
      nome: dados.nome.trim(),
      email: dados.email.trim().toLocaleLowerCase('pt-BR'),
      dataNascimento: dados.dataNascimento,
      hashSenha: HASH_LOCAL
    };

    this.usuarioService.criar(usuario).subscribe({
      next: (criado) => {
        this.concluirAcesso(criado);
        this.carregandoCadastro = false;
      },
      error: (erro) => {
        this.erroCadastro = erro.status === 409
          ? 'Esse e-mail já está cadastrado. Use a aba Entrar.'
          : 'Não foi possível criar a conta. Confira os dados e tente novamente.';
        this.carregandoCadastro = false;
      }
    });
  }

  private concluirAcesso(usuario: Usuario): void {
    this.userContext.selecionarUsuario(usuario);
    const retorno = this.route.snapshot.queryParamMap.get('returnUrl');
    void this.router.navigateByUrl(retorno?.startsWith('/') ? retorno : '/campanhas');
  }
}
