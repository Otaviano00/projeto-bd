import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';

import {
  ArquivoService,
  Item,
  Personagem,
  PersonagemService,
  Sessao,
  Sistema,
  SistemaService,
  UserContextService,
  Usuario,
  UsuarioService
} from '../../../core';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { FileUploadDialogComponent, FileUploadDialogData } from '../../../shared/components/file-upload/file-upload-dialog.component';
import { FichaViewerDialogComponent } from '../../../shared/components/ficha-viewer/ficha-viewer-dialog.component';
import { AdicionarItemDialogComponent } from '../dialogs/adicionar-item-dialog.component';
import { TransferirItemDialogComponent } from '../dialogs/transferir-item-dialog.component';
import { VincularSistemaDialogComponent } from '../dialogs/vincular-sistema-dialog.component';

@Component({
  selector: 'app-personagem-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatTabsModule,
    MatProgressSpinnerModule,
    MatTooltipModule
  ],
  templateUrl: './personagem-detail.component.html',
  styleUrl: './personagem-detail.component.scss'
})
export class PersonagemDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly personagemService = inject(PersonagemService);
  private readonly usuarioService = inject(UsuarioService);
  private readonly sistemaService = inject(SistemaService);
  readonly arquivoService = inject(ArquivoService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
  readonly userContext = inject(UserContextService);

  idPersonagem!: number;
  personagem?: Personagem;
  nomeDono = '';

  itens: Item[] = [];
  sistemas: Sistema[] = [];
  sessoes: Sessao[] = [];
  outrosPersonagens: Personagem[] = [];

  carregando = true;

  get ehDono(): boolean {
    const idDono = this.personagem
      ? (this.personagem.usuario as Usuario)?.idUsuario ??
        (this.personagem.usuario as { idUsuario: number })?.idUsuario
      : null;
    return idDono === this.userContext.currentUserId();
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.idPersonagem = +id;
      this.carregarTodosDados();
    }
  }

  carregarTodosDados(): void {
    this.carregando = true;

    this.personagemService.buscarPorId(this.idPersonagem).subscribe({
      next: (p) => {
        this.personagem = p;
        this.carregarDono(p);
        this.carregarItens();
        this.carregarSistemas();
        this.carregarSessoes();
        this.carregarOutrosPersonagens();
        this.carregando = false;
      },
      error: () => this.carregando = false
    });
  }

  private carregarDono(p: Personagem): void {
    const idDono = (p.usuario as Usuario)?.idUsuario ?? (p.usuario as { idUsuario: number })?.idUsuario;
    if (idDono) {
      this.usuarioService.buscarPorId(idDono).subscribe({
        next: (u) => this.nomeDono = u.nome,
        error: () => this.nomeDono = `Jogador #${idDono}`
      });
    }
  }

  carregarItens(): void {
    this.personagemService.buscarItens(this.idPersonagem).subscribe({
      next: (lista) => this.itens = lista
    });
  }

  carregarSistemas(): void {
    this.personagemService.buscarSistemas(this.idPersonagem).subscribe({
      next: (lista) => this.sistemas = lista
    });
  }

  carregarSessoes(): void {
    this.personagemService.buscarSessoes(this.idPersonagem).subscribe({
      next: (lista) => this.sessoes = lista
    });
  }

  carregarOutrosPersonagens(): void {
    this.personagemService.listar().subscribe({
      next: (todos) => {
        this.outrosPersonagens = todos.filter(p => p.idPersonagem !== this.idPersonagem);
      }
    });
  }

  // ---- Mídia / Imagem Avatar ----

  alterarAvatar(): void {
    const data: FileUploadDialogData = {
      titulo: 'Alterar Imagem do Personagem',
      subtitulo: 'Selecione ou arraste uma imagem (PNG, JPEG, GIF ou WEBP) de até 5 MB',
      accept: 'image/png,image/jpeg,image/gif,image/webp',
      maxBytes: 5 * 1024 * 1024,
      icone: 'add_a_photo'
    };

    const ref = this.dialog.open(FileUploadDialogComponent, { data, width: '440px' });
    ref.afterClosed().subscribe((arquivo: File | undefined) => {
      if (arquivo) {
        this.arquivoService.salvarImagem('personagens', this.idPersonagem, arquivo).subscribe({
          next: () => {
            this.snackBar.open('Imagem atualizada com sucesso!', 'OK', { duration: 3000 });
            this.personagem!.temImagem = true;
          }
        });
      }
    });
  }

  removerAvatar(): void {
    const data: ConfirmDialogData = {
      titulo: 'Remover Imagem',
      mensagem: 'Deseja remover a imagem deste personagem?',
      textoConfirmar: 'Remover',
      corBotao: 'warn',
      icone: 'delete'
    };

    const ref = this.dialog.open(ConfirmDialogComponent, { data, width: '400px' });
    ref.afterClosed().subscribe(confirmado => {
      if (confirmado) {
        this.arquivoService.removerImagem('personagens', this.idPersonagem).subscribe({
          next: () => {
            this.snackBar.open('Imagem removida!', 'OK', { duration: 3000 });
            this.personagem!.temImagem = false;
          }
        });
      }
    });
  }

  // ---- Inventário & Transferência de Itens ----

  abrirDialogAdicionarItem(): void {
    const ref = this.dialog.open(AdicionarItemDialogComponent, { width: '440px' });
    ref.afterClosed().subscribe((dados: { idItem: number; quantidade: number } | undefined) => {
      if (dados) {
        this.personagemService.associarItem(this.idPersonagem, dados.idItem, dados.quantidade).subscribe({
          next: () => {
            this.snackBar.open('Item adicionado ao inventário!', 'OK', { duration: 3000 });
            this.carregarItens();
          }
        });
      }
    });
  }

  abrirDialogTransferirItem(item: Item): void {
    const ref = this.dialog.open(TransferirItemDialogComponent, {
      data: {
        idOrigem: this.idPersonagem,
        nomeOrigem: this.personagem!.nome,
        item,
        outrosPersonagens: this.outrosPersonagens
      },
      width: '460px'
    });

    ref.afterClosed().subscribe((res: { para: number; quantidade: number } | undefined) => {
      if (res) {
        this.personagemService.transferirItem(this.idPersonagem, res.para, item.idItem!, res.quantidade).subscribe({
          next: () => {
            this.snackBar.open(
              `Item "${item.nome}" transferido com sucesso! Transação ACID concluída no banco.`,
              'OK',
              { duration: 4500 }
            );
            this.carregarItens();
          }
        });
      }
    });
  }

  removerItemDoInventario(item: Item): void {
    const data: ConfirmDialogData = {
      titulo: 'Remover do Inventário',
      mensagem: `Deseja remover o item "${item.nome}" do inventário deste personagem?`,
      textoConfirmar: 'Remover',
      corBotao: 'warn',
      icone: 'delete'
    };

    const ref = this.dialog.open(ConfirmDialogComponent, { data, width: '400px' });
    ref.afterClosed().subscribe(confirmado => {
      if (confirmado) {
        this.personagemService.desassociarItem(this.idPersonagem, item.idItem!).subscribe({
          next: () => {
            this.snackBar.open('Item removido do inventário!', 'OK', { duration: 3000 });
            this.carregarItens();
          }
        });
      }
    });
  }

  // ---- Sistemas & Fichas PDF ----

  abrirDialogVincularSistema(): void {
    const idsJaVinculados = this.sistemas.map(s => s.idSistema!);
    const ref = this.dialog.open(VincularSistemaDialogComponent, {
      data: { sistemasJaVinculadosIds: idsJaVinculados },
      width: '440px'
    });

    ref.afterClosed().subscribe((idSistema: number | undefined) => {
      if (idSistema) {
        this.personagemService.associarSistema(this.idPersonagem, idSistema).subscribe({
          next: () => {
            this.snackBar.open('Sistema vinculado com sucesso!', 'OK', { duration: 3000 });
            this.carregarSistemas();
          }
        });
      }
    });
  }

  desvincularSistema(s: Sistema): void {
    const data: ConfirmDialogData = {
      titulo: 'Desvincular Sistema',
      mensagem: `Deseja desvincular o sistema "${s.nome}" deste personagem? A ficha associada será removida.`,
      textoConfirmar: 'Desvincular',
      corBotao: 'warn',
      icone: 'link_off'
    };

    const ref = this.dialog.open(ConfirmDialogComponent, { data, width: '420px' });
    ref.afterClosed().subscribe(confirmado => {
      if (confirmado) {
        this.personagemService.desassociarSistema(this.idPersonagem, s.idSistema!).subscribe({
          next: () => {
            this.snackBar.open('Sistema desvinculado!', 'OK', { duration: 3000 });
            this.carregarSistemas();
          }
        });
      }
    });
  }

  abrirVisualizadorFicha(s: Sistema): void {
    const url = this.arquivoService.getFichaUrl('personagens', this.idPersonagem, s.idSistema!);
    this.dialog.open(FichaViewerDialogComponent, {
      data: {
        titulo: `Ficha: ${this.personagem?.nome} (${s.nome})`,
        url
      },
      width: '80vw',
      maxWidth: '1000px'
    });
  }

  uploadFicha(s: Sistema): void {
    const data: FileUploadDialogData = {
      titulo: `Enviar Ficha de ${this.personagem?.nome}`,
      subtitulo: `Sistema: ${s.nome}. Formato aceito: PDF ou imagem`,
      accept: 'application/pdf,image/png,image/jpeg,image/gif,image/webp',
      icone: 'upload_file'
    };

    const ref = this.dialog.open(FileUploadDialogComponent, { data, width: '440px' });
    ref.afterClosed().subscribe((arquivo: File | undefined) => {
      if (arquivo) {
        this.arquivoService.salvarFicha('personagens', this.idPersonagem, s.idSistema!, arquivo).subscribe({
          next: () => {
            this.snackBar.open('Ficha enviada e salva no banco (BLOB) com sucesso!', 'OK', { duration: 3500 });
            this.carregarSistemas();
          }
        });
      }
    });
  }

  removerFicha(s: Sistema): void {
    const data: ConfirmDialogData = {
      titulo: 'Remover Ficha',
      mensagem: `Deseja remover o arquivo da ficha no sistema "${s.nome}"?`,
      textoConfirmar: 'Remover',
      corBotao: 'warn',
      icone: 'delete'
    };

    const ref = this.dialog.open(ConfirmDialogComponent, { data, width: '400px' });
    ref.afterClosed().subscribe(confirmado => {
      if (confirmado) {
        this.arquivoService.removerFicha('personagens', this.idPersonagem, s.idSistema!).subscribe({
          next: () => {
            this.snackBar.open('Ficha removida do banco!', 'OK', { duration: 3000 });
            this.carregarSistemas();
          }
        });
      }
    });
  }
}
