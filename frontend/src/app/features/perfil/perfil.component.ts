import { CommonModule, DatePipe } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import {
  MARCADOR_PERFIL_LOCAL,
  UserContextService,
  Usuario,
  UsuarioService
} from '../../core';
import {
  ConfirmDialogComponent,
  ConfirmDialogData
} from '../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-perfil',
  standalone: true,
  imports: [
    CommonModule,
    DatePipe,
    ReactiveFormsModule,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './perfil.component.html',
  styleUrl: './perfil.component.scss'
})
export class PerfilComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly usuarioService = inject(UsuarioService);
  private readonly userContext = inject(UserContextService);
  private readonly router = inject(Router);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  readonly form = this.fb.nonNullable.group({
    nome: ['', [Validators.required, Validators.maxLength(120)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(255)]],
    dataNascimento: ['', [Validators.required]]
  });

  usuarioAtual = this.userContext.currentUser();
  salvando = false;
  excluindo = false;
  erro = '';

  ngOnInit(): void {
    if (!this.usuarioAtual) {
      void this.router.navigate(['/acesso']);
      return;
    }

    this.form.patchValue({
      nome: this.usuarioAtual.nome,
      email: this.usuarioAtual.email,
      dataNascimento: this.usuarioAtual.dataNascimento
    });
  }

  salvar(): void {
    const idUsuario = this.usuarioAtual?.idUsuario;
    if (!idUsuario || this.form.invalid || this.salvando) {
      this.form.markAllAsTouched();
      return;
    }

    this.salvando = true;
    this.erro = '';
    const dados = this.form.getRawValue();
    const payload: Usuario = {
      idUsuario,
      nome: dados.nome.trim(),
      email: dados.email.trim().toLocaleLowerCase('pt-BR'),
      dataNascimento: dados.dataNascimento,
      hashSenha: MARCADOR_PERFIL_LOCAL
    };

    this.usuarioService.atualizar(idUsuario, payload).subscribe({
      next: (usuario) => {
        this.usuarioAtual = usuario;
        this.userContext.selecionarUsuario(usuario);
        this.salvando = false;
        this.snackBar.open('Perfil atualizado.', 'OK', { duration: 3000 });
      },
      error: (erro) => {
        this.salvando = false;
        this.erro = erro.status === 409
          ? 'Esse e-mail já está em uso por outra conta.'
          : 'Não foi possível atualizar o perfil.';
      }
    });
  }

  confirmarExclusao(): void {
    const idUsuario = this.usuarioAtual?.idUsuario;
    if (!idUsuario || this.excluindo) {
      return;
    }

    const data: ConfirmDialogData = {
      titulo: 'Excluir minha conta',
      mensagem: 'Sua conta será removida permanentemente. Campanhas e personagens vinculados podem impedir esta ação.',
      textoConfirmar: 'Excluir conta',
      corBotao: 'warn',
      icone: 'delete_forever'
    };

    this.dialog.open(ConfirmDialogComponent, { data, width: '440px' })
      .afterClosed()
      .subscribe((confirmado) => {
        if (!confirmado) {
          return;
        }

        this.excluindo = true;
        this.erro = '';
        this.usuarioService.remover(idUsuario).subscribe({
          next: () => {
            this.userContext.limparUsuario();
            void this.router.navigate(['/acesso']);
          },
          error: (erro) => {
            this.excluindo = false;
            this.erro = erro.status === 409
              ? 'A conta possui campanhas ou personagens vinculados e não pode ser excluída.'
              : 'Não foi possível excluir a conta.';
          }
        });
      });
  }
}
