import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';

import {
  ArquivoService,
  Cenario,
  CenarioService,
  Item,
  ItemService,
  Monstro,
  MonstroService,
  NPC,
  NpcService,
  RecursoComImagem,
  Sistema,
  SistemaService
} from '../../../core';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { FileUploadDialogComponent, FileUploadDialogData } from '../../../shared/components/file-upload/file-upload-dialog.component';
import { SistemaDialogComponent } from '../dialogs/sistema-dialog.component';
import { FichasTemplateManagerDialogComponent } from '../dialogs/fichas-template-manager-dialog.component';
import { ItemDialogComponent } from '../dialogs/item-dialog.component';
import { NPCDialogComponent } from '../dialogs/npc-dialog.component';
import { MonstroDialogComponent } from '../dialogs/monstro-dialog.component';
import { CenarioDialogComponent } from '../dialogs/cenario-dialog.component';
import { GerenciarVinculosDialogComponent } from '../dialogs/gerenciar-vinculos-dialog.component';
import { RelacionamentosDialogComponent } from '../dialogs/relacionamentos-dialog.component';

@Component({
  selector: 'app-compendio-hub',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatTabsModule,
    MatChipsModule,
    MatProgressSpinnerModule,
    MatTooltipModule
  ],
  templateUrl: './compendio-hub.component.html',
  styleUrl: './compendio-hub.component.scss'
})
export class CompendioHubComponent implements OnInit {
  private readonly sistemaService = inject(SistemaService);
  private readonly itemService = inject(ItemService);
  private readonly npcService = inject(NpcService);
  private readonly monstroService = inject(MonstroService);
  private readonly cenarioService = inject(CenarioService);
  readonly arquivoService = inject(ArquivoService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  sistemas: Sistema[] = [];
  itens: Item[] = [];
  npcs: NPC[] = [];
  monstros: Monstro[] = [];
  cenarios: Cenario[] = [];

  carregando = true;
  termoBusca = '';

  ngOnInit(): void {
    this.carregarTodos();
  }

  carregarTodos(): void {
    this.carregando = true;

    this.carregarSistemas();
    this.carregarItens();
    this.carregarNPCs();
    this.carregarMonstros();
    this.carregarCenarios();

    setTimeout(() => this.carregando = false, 400);
  }

  // ---- Métodos de Carga ----

  carregarSistemas(): void {
    this.sistemaService.listar().subscribe(s => this.sistemas = s);
  }
  carregarItens(): void {
    this.itemService.listar().subscribe(i => this.itens = i);
  }
  carregarNPCs(): void {
    this.npcService.listar().subscribe(n => this.npcs = n);
  }
  carregarMonstros(): void {
    this.monstroService.listar().subscribe(m => this.monstros = m);
  }
  carregarCenarios(): void {
    this.cenarioService.listar().subscribe(c => this.cenarios = c);
  }

  // ---- Filtros ----

  get sistemasFiltrados(): Sistema[] {
    const q = this.termoBusca.toLowerCase().trim();
    if (!q) return this.sistemas;
    return this.sistemas.filter(s =>
      s.nome.toLowerCase().includes(q) ||
      (s.editora?.toLowerCase() || '').includes(q)
    );
  }

  get itensFiltrados(): Item[] {
    const q = this.termoBusca.toLowerCase().trim();
    if (!q) return this.itens;
    return this.itens.filter(i =>
      i.nome.toLowerCase().includes(q) ||
      (i.descricao?.toLowerCase() || '').includes(q)
    );
  }

  get npcsFiltrados(): NPC[] {
    const q = this.termoBusca.toLowerCase().trim();
    if (!q) return this.npcs;
    return this.npcs.filter(n =>
      n.nome.toLowerCase().includes(q) ||
      n.descricao.toLowerCase().includes(q)
    );
  }

  get monstrosFiltrados(): Monstro[] {
    const q = this.termoBusca.toLowerCase().trim();
    if (!q) return this.monstros;
    return this.monstros.filter(m =>
      m.nome.toLowerCase().includes(q) ||
      m.descricao.toLowerCase().includes(q)
    );
  }

  get cenariosFiltrados(): Cenario[] {
    const q = this.termoBusca.toLowerCase().trim();
    if (!q) return this.cenarios;
    return this.cenarios.filter(c =>
      c.nome.toLowerCase().includes(q) ||
      c.descricao.toLowerCase().includes(q)
    );
  }

  // ---- Upload de Imagem Genérico (BLOB) ----

  alterarImagem(tipo: RecursoComImagem, id: number, nome: string): void {
    const data: FileUploadDialogData = {
      titulo: `Alterar Imagem: ${nome}`,
      subtitulo: 'Selecione ou arraste uma imagem (PNG, JPEG, GIF ou WEBP) de até 5 MB',
      accept: 'image/png,image/jpeg,image/gif,image/webp',
      maxBytes: 5 * 1024 * 1024,
      icone: 'add_a_photo'
    };

    const ref = this.dialog.open(FileUploadDialogComponent, { data, width: '440px' });
    ref.afterClosed().subscribe((arquivo: File | undefined) => {
      if (arquivo) {
        this.arquivoService.salvarImagem(tipo, id, arquivo).subscribe({
          next: () => {
            this.snackBar.open('Imagem atualizada e salva no banco!', 'OK', { duration: 3000 });
            this.atualizarLista(tipo);
          }
        });
      }
    });
  }

  removerImagem(tipo: RecursoComImagem, id: number): void {
    const data: ConfirmDialogData = {
      titulo: 'Remover Imagem',
      mensagem: 'Deseja remover a imagem desta entidade?',
      textoConfirmar: 'Remover',
      corBotao: 'warn',
      icone: 'delete'
    };

    const ref = this.dialog.open(ConfirmDialogComponent, { data, width: '400px' });
    ref.afterClosed().subscribe(confirmado => {
      if (confirmado) {
        this.arquivoService.removerImagem(tipo, id).subscribe({
          next: () => {
            this.snackBar.open('Imagem removida!', 'OK', { duration: 3000 });
            this.atualizarLista(tipo);
          }
        });
      }
    });
  }

  private atualizarLista(tipo: RecursoComImagem): void {
    switch (tipo) {
      case 'itens': this.carregarItens(); break;
      case 'npcs': this.carregarNPCs(); break;
      case 'monstros': this.carregarMonstros(); break;
      case 'cenarios': this.carregarCenarios(); break;
    }
  }

  // ---- CRUD Sistemas ----

  abrirDialogSistema(sistema?: Sistema): void {
    const ref = this.dialog.open(SistemaDialogComponent, { data: { sistema }, width: '480px' });
    ref.afterClosed().subscribe(dados => {
      if (dados) {
        if (sistema?.idSistema) {
          this.sistemaService.atualizar(sistema.idSistema, dados).subscribe({
            next: () => {
              this.snackBar.open('Sistema atualizado com sucesso!', 'OK', { duration: 3000 });
              this.carregarSistemas();
            }
          });
        } else {
          this.sistemaService.criar(dados).subscribe({
            next: () => {
              this.snackBar.open('Sistema criado com sucesso!', 'OK', { duration: 3000 });
              this.carregarSistemas();
            }
          });
        }
      }
    });
  }

  excluirSistema(s: Sistema): void {
    const data: ConfirmDialogData = {
      titulo: 'Excluir Sistema',
      mensagem: `Deseja excluir o sistema "${s.nome}"?`,
      textoConfirmar: 'Excluir',
      corBotao: 'warn',
      icone: 'warning'
    };

    const ref = this.dialog.open(ConfirmDialogComponent, { data, width: '420px' });
    ref.afterClosed().subscribe(conf => {
      if (conf) {
        this.sistemaService.remover(s.idSistema!).subscribe({
          next: () => {
            this.snackBar.open('Sistema removido!', 'OK', { duration: 3000 });
            this.carregarSistemas();
          }
        });
      }
    });
  }

  gerenciarTemplatesFicha(sistema: Sistema): void {
    this.dialog.open(FichasTemplateManagerDialogComponent, {
      data: { sistema },
      width: '600px'
    });
  }

  gerenciarRelacoesSistema(sistema: Sistema): void {
    this.dialog.open(GerenciarVinculosDialogComponent, {
      data: { modo: 'sistema', sistema },
      width: '680px'
    });
  }

  gerenciarSistemasEntidade(
    tipoEntidade: 'itens' | 'npcs' | 'monstros',
    idEntidade: number,
    nomeEntidade: string
  ): void {
    this.dialog.open(GerenciarVinculosDialogComponent, {
      data: { modo: 'entidade', tipoEntidade, idEntidade, nomeEntidade },
      width: '680px'
    });
  }

  visualizarRelacionamentos(
    tipo: 'itens' | 'npcs' | 'cenarios',
    id: number,
    nome: string
  ): void {
    this.dialog.open(RelacionamentosDialogComponent, {
      data: { tipo, id, nome },
      width: '540px'
    });
  }

  // ---- CRUD Itens ----

  abrirDialogItem(item?: Item): void {
    const ref = this.dialog.open(ItemDialogComponent, { data: { item }, width: '460px' });
    ref.afterClosed().subscribe(dados => {
      if (dados) {
        if (item?.idItem) {
          this.itemService.atualizar(item.idItem, dados).subscribe({
            next: () => {
              this.snackBar.open('Item atualizado com sucesso!', 'OK', { duration: 3000 });
              this.carregarItens();
            }
          });
        } else {
          this.itemService.criar(dados).subscribe({
            next: () => {
              this.snackBar.open('Item criado com sucesso!', 'OK', { duration: 3000 });
              this.carregarItens();
            }
          });
        }
      }
    });
  }

  excluirItem(i: Item): void {
    const data: ConfirmDialogData = {
      titulo: 'Excluir Item',
      mensagem: `Deseja excluir o item "${i.nome}"?`,
      textoConfirmar: 'Excluir',
      corBotao: 'warn',
      icone: 'warning'
    };
    const ref = this.dialog.open(ConfirmDialogComponent, { data, width: '400px' });
    ref.afterClosed().subscribe(conf => {
      if (conf) {
        this.itemService.remover(i.idItem!).subscribe({
          next: () => {
            this.snackBar.open('Item removido!', 'OK', { duration: 3000 });
            this.carregarItens();
          }
        });
      }
    });
  }

  // ---- CRUD NPCs ----

  abrirDialogNpc(npc?: NPC): void {
    const ref = this.dialog.open(NPCDialogComponent, { data: { npc }, width: '460px' });
    ref.afterClosed().subscribe(dados => {
      if (dados) {
        if (npc?.idNpc) {
          this.npcService.atualizar(npc.idNpc, dados).subscribe({
            next: () => {
              this.snackBar.open('NPC atualizado com sucesso!', 'OK', { duration: 3000 });
              this.carregarNPCs();
            }
          });
        } else {
          this.npcService.criar(dados).subscribe({
            next: () => {
              this.snackBar.open('NPC criado com sucesso!', 'OK', { duration: 3000 });
              this.carregarNPCs();
            }
          });
        }
      }
    });
  }

  excluirNpc(n: NPC): void {
    const data: ConfirmDialogData = {
      titulo: 'Excluir NPC',
      mensagem: `Deseja excluir o NPC "${n.nome}"?`,
      textoConfirmar: 'Excluir',
      corBotao: 'warn',
      icone: 'warning'
    };
    const ref = this.dialog.open(ConfirmDialogComponent, { data, width: '400px' });
    ref.afterClosed().subscribe(conf => {
      if (conf) {
        this.npcService.remover(n.idNpc!).subscribe({
          next: () => {
            this.snackBar.open('NPC removido!', 'OK', { duration: 3000 });
            this.carregarNPCs();
          }
        });
      }
    });
  }

  // ---- CRUD Monstros ----

  abrirDialogMonstro(monstro?: Monstro): void {
    const ref = this.dialog.open(MonstroDialogComponent, { data: { monstro }, width: '460px' });
    ref.afterClosed().subscribe(dados => {
      if (dados) {
        if (monstro?.idMonstro) {
          this.monstroService.atualizar(monstro.idMonstro, dados).subscribe({
            next: () => {
              this.snackBar.open('Monstro atualizado com sucesso!', 'OK', { duration: 3000 });
              this.carregarMonstros();
            }
          });
        } else {
          this.monstroService.criar(dados).subscribe({
            next: () => {
              this.snackBar.open('Monstro criado com sucesso!', 'OK', { duration: 3000 });
              this.carregarMonstros();
            }
          });
        }
      }
    });
  }

  excluirMonstro(m: Monstro): void {
    const data: ConfirmDialogData = {
      titulo: 'Excluir Monstro',
      mensagem: `Deseja excluir a criatura "${m.nome}"?`,
      textoConfirmar: 'Excluir',
      corBotao: 'warn',
      icone: 'warning'
    };
    const ref = this.dialog.open(ConfirmDialogComponent, { data, width: '400px' });
    ref.afterClosed().subscribe(conf => {
      if (conf) {
        this.monstroService.remover(m.idMonstro!).subscribe({
          next: () => {
            this.snackBar.open('Monstro removido!', 'OK', { duration: 3000 });
            this.carregarMonstros();
          }
        });
      }
    });
  }

  // ---- CRUD Cenários ----

  abrirDialogCenario(cenario?: Cenario): void {
    const ref = this.dialog.open(CenarioDialogComponent, { data: { cenario }, width: '460px' });
    ref.afterClosed().subscribe(dados => {
      if (dados) {
        if (cenario?.idCenario) {
          this.cenarioService.atualizar(cenario.idCenario, dados).subscribe({
            next: () => {
              this.snackBar.open('Cenário atualizado com sucesso!', 'OK', { duration: 3000 });
              this.carregarCenarios();
            }
          });
        } else {
          this.cenarioService.criar(dados).subscribe({
            next: () => {
              this.snackBar.open('Cenário criado com sucesso!', 'OK', { duration: 3000 });
              this.carregarCenarios();
            }
          });
        }
      }
    });
  }

  excluirCenario(c: Cenario): void {
    const data: ConfirmDialogData = {
      titulo: 'Excluir Cenário',
      mensagem: `Deseja excluir o cenário "${c.nome}"?`,
      textoConfirmar: 'Excluir',
      corBotao: 'warn',
      icone: 'warning'
    };
    const ref = this.dialog.open(ConfirmDialogComponent, { data, width: '400px' });
    ref.afterClosed().subscribe(conf => {
      if (conf) {
        this.cenarioService.remover(c.idCenario!).subscribe({
          next: () => {
            this.snackBar.open('Cenário removido!', 'OK', { duration: 3000 });
            this.carregarCenarios();
          }
        });
      }
    });
  }
}
