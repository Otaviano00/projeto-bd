import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { forkJoin, map, Observable } from 'rxjs';
import {
  ArquivoService,
  ItemService,
  MonstroService,
  NpcService,
  PersonagemService,
  Sistema,
  SistemaService,
  RecursoComFicha,
  UserContextService,
  Usuario
} from '../../../core';
import {
  ConfirmDialogComponent,
  ConfirmDialogData
} from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import {
  FichaViewerDialogComponent
} from '../../../shared/components/ficha-viewer/ficha-viewer-dialog.component';
import {
  FileUploadDialogComponent,
  FileUploadDialogData
} from '../../../shared/components/file-upload/file-upload-dialog.component';

type TipoVinculo = 'itens' | 'npcs' | 'monstros' | 'personagens';
type TipoEntidade = Exclude<TipoVinculo, 'personagens'>;

export interface GerenciarVinculosDialogData {
  modo: 'sistema' | 'entidade';
  sistema?: Sistema;
  tipoEntidade?: TipoEntidade;
  idEntidade?: number;
  nomeEntidade?: string;
}

interface OpcaoVinculo {
  id: number;
  nome: string;
  gerenciavel?: boolean;
}

@Component({
  selector: 'app-gerenciar-vinculos-dialog',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatDialogModule,
    MatButtonModule,
    MatButtonToggleModule,
    MatFormFieldModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatSelectModule,
    MatTooltipModule
  ],
  templateUrl: './gerenciar-vinculos-dialog.component.html',
  styleUrl: './gerenciar-vinculos-dialog.component.scss'
})
export class GerenciarVinculosDialogComponent implements OnInit {
  readonly dialogRef = inject(MatDialogRef<GerenciarVinculosDialogComponent>);
  readonly data = inject<GerenciarVinculosDialogData>(MAT_DIALOG_DATA);

  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
  private readonly sistemaService = inject(SistemaService);
  private readonly itemService = inject(ItemService);
  private readonly npcService = inject(NpcService);
  private readonly monstroService = inject(MonstroService);
  private readonly personagemService = inject(PersonagemService);
  private readonly arquivoService = inject(ArquivoService);
  private readonly userContext = inject(UserContextService);

  aba: TipoVinculo = 'itens';
  todos: OpcaoVinculo[] = [];
  vinculados: OpcaoVinculo[] = [];
  idSelecionado?: number;
  carregando = true;
  salvando = false;
  private versaoCarregamento = 0;

  readonly rotulos: Record<TipoVinculo, string> = {
    itens: 'Itens',
    npcs: 'NPCs',
    monstros: 'Monstros',
    personagens: 'Personagens'
  };

  ngOnInit(): void {
    if (this.data.modo === 'sistema') {
      this.carregarAbaSistema();
    } else {
      this.carregarSistemasEntidade();
    }
  }

  selecionarAba(tipo: TipoVinculo): void {
    this.aba = tipo;
    this.idSelecionado = undefined;
    this.carregarAbaSistema();
  }

  get disponiveis(): OpcaoVinculo[] {
    const vinculados = new Set(this.vinculados.map((item) => item.id));
    return this.todos.filter((item) => !vinculados.has(item.id));
  }

  vincular(): void {
    if (!this.idSelecionado || this.salvando) {
      return;
    }

    this.salvando = true;
    const requisicao = this.data.modo === 'sistema'
      ? this.associarNoSistema(this.idSelecionado)
      : this.associarSistemaNaEntidade(this.idSelecionado);

    requisicao.subscribe({
      next: () => {
        this.snackBar.open('Vínculo criado.', 'OK', { duration: 2500 });
        this.idSelecionado = undefined;
        this.salvando = false;
        this.recarregar();
      },
      error: () => this.salvando = false
    });
  }

  confirmarRemocao(item: OpcaoVinculo): void {
    if (item.gerenciavel === false) {
      return;
    }

    const data: ConfirmDialogData = {
      titulo: 'Remover vínculo',
      mensagem: `Deseja remover o vínculo de "${item.nome}" com este sistema?`,
      textoConfirmar: 'Remover',
      corBotao: 'warn',
      icone: 'link_off'
    };

    this.dialog.open(ConfirmDialogComponent, { data, width: '420px' })
      .afterClosed()
      .subscribe((confirmado) => {
        if (!confirmado) {
          return;
        }

        const requisicao = this.data.modo === 'sistema'
          ? this.desassociarDoSistema(item.id)
          : this.desassociarSistemaDaEntidade(item.id);

        requisicao.subscribe({
          next: () => {
            this.snackBar.open('Vínculo removido.', 'OK', { duration: 2500 });
            this.recarregar();
          }
        });
      });
  }

  visualizarFicha(sistema: OpcaoVinculo): void {
    const tipo = this.data.tipoEntidade as RecursoComFicha;
    const id = this.data.idEntidade!;
    this.dialog.open(FichaViewerDialogComponent, {
      data: {
        titulo: `Ficha: ${this.data.nomeEntidade} (${sistema.nome})`,
        url: this.arquivoService.getFichaUrl(tipo, id, sistema.id)
      },
      width: '80vw',
      maxWidth: '1000px'
    });
  }

  enviarFicha(sistema: OpcaoVinculo): void {
    const data: FileUploadDialogData = {
      titulo: `Ficha de ${this.data.nomeEntidade}`,
      subtitulo: `Arquivo do sistema ${sistema.nome} (PDF ou imagem, até 10 MB)`,
      accept: 'application/pdf,image/png,image/jpeg,image/gif,image/webp',
      icone: 'upload_file'
    };

    this.dialog.open(FileUploadDialogComponent, { data, width: '440px' })
      .afterClosed()
      .subscribe((arquivo: File | undefined) => {
        if (!arquivo) {
          return;
        }

        this.arquivoService.salvarFicha(
          this.data.tipoEntidade as RecursoComFicha,
          this.data.idEntidade!,
          sistema.id,
          arquivo
        ).subscribe({
          next: () => this.snackBar.open('Ficha atualizada.', 'OK', { duration: 2500 })
        });
      });
  }

  removerFicha(sistema: OpcaoVinculo): void {
    const data: ConfirmDialogData = {
      titulo: 'Remover ficha',
      mensagem: `Remover a ficha vinculada ao sistema "${sistema.nome}"?`,
      textoConfirmar: 'Remover ficha',
      corBotao: 'warn',
      icone: 'delete'
    };

    this.dialog.open(ConfirmDialogComponent, { data, width: '420px' })
      .afterClosed()
      .subscribe((confirmado) => {
        if (!confirmado) {
          return;
        }

        this.arquivoService.removerFicha(
          this.data.tipoEntidade as RecursoComFicha,
          this.data.idEntidade!,
          sistema.id
        ).subscribe({
          next: () => this.snackBar.open('Ficha removida.', 'OK', { duration: 2500 })
        });
      });
  }

  private recarregar(): void {
    if (this.data.modo === 'sistema') {
      this.carregarAbaSistema();
    } else {
      this.carregarSistemasEntidade();
    }
  }

  private carregarAbaSistema(): void {
    const idSistema = this.data.sistema?.idSistema;
    if (!idSistema) {
      this.carregando = false;
      return;
    }

    this.carregando = true;
    const versao = ++this.versaoCarregamento;
    forkJoin({
      todos: this.listarTodosDaAba(),
      vinculados: this.listarVinculadosDaAba(idSistema)
    }).subscribe({
      next: ({ todos, vinculados }) => {
        if (versao !== this.versaoCarregamento) {
          return;
        }
        this.todos = todos;
        this.vinculados = vinculados;
        this.carregando = false;
      },
      error: () => {
        if (versao === this.versaoCarregamento) {
          this.carregando = false;
        }
      }
    });
  }

  private carregarSistemasEntidade(): void {
    this.carregando = true;
    forkJoin({
      todos: this.sistemaService.listar().pipe(
        map((lista) => lista.map((sistema) => ({ id: sistema.idSistema!, nome: sistema.nome })))
      ),
      vinculados: this.listarSistemasDaEntidade()
    }).subscribe({
      next: ({ todos, vinculados }) => {
        this.todos = todos;
        this.vinculados = vinculados;
        this.carregando = false;
      },
      error: () => this.carregando = false
    });
  }

  private listarTodosDaAba(): Observable<OpcaoVinculo[]> {
    switch (this.aba) {
      case 'itens':
        return this.itemService.listar().pipe(
          map((lista) => lista.map((item) => ({ id: item.idItem!, nome: item.nome })))
        );
      case 'npcs':
        return this.npcService.listar().pipe(
          map((lista) => lista.map((npc) => ({ id: npc.idNpc!, nome: npc.nome })))
        );
      case 'monstros':
        return this.monstroService.listar().pipe(
          map((lista) => lista.map((monstro) => ({ id: monstro.idMonstro!, nome: monstro.nome })))
        );
      case 'personagens':
        return this.personagemService.listar().pipe(
          map((lista) => lista
            .filter((personagem) => this.ehMeuPersonagem(personagem))
            .map((personagem) => ({ id: personagem.idPersonagem!, nome: personagem.nome })))
        );
    }
  }

  private listarVinculadosDaAba(idSistema: number): Observable<OpcaoVinculo[]> {
    switch (this.aba) {
      case 'itens':
        return this.sistemaService.buscarItens(idSistema).pipe(
          map((lista) => lista.map((item) => ({ id: item.idItem!, nome: item.nome })))
        );
      case 'npcs':
        return this.sistemaService.buscarNPCs(idSistema).pipe(
          map((lista) => lista.map((npc) => ({ id: npc.idNpc!, nome: npc.nome })))
        );
      case 'monstros':
        return this.sistemaService.buscarMonstros(idSistema).pipe(
          map((lista) => lista.map((monstro) => ({ id: monstro.idMonstro!, nome: monstro.nome })))
        );
      case 'personagens':
        return this.sistemaService.buscarPersonagens(idSistema).pipe(
          map((lista) => lista.map((personagem) => ({
            id: personagem.idPersonagem!,
            nome: personagem.nome,
            gerenciavel: this.ehMeuPersonagem(personagem)
          })))
        );
    }
  }

  private listarSistemasDaEntidade(): Observable<OpcaoVinculo[]> {
    const id = this.data.idEntidade!;
    let requisicao: Observable<Sistema[]>;
    switch (this.data.tipoEntidade) {
      case 'itens':
        requisicao = this.itemService.buscarSistemas(id);
        break;
      case 'npcs':
        requisicao = this.npcService.buscarSistemas(id);
        break;
      case 'monstros':
        requisicao = this.monstroService.buscarSistemas(id);
        break;
      default:
        requisicao = new Observable((subscritor) => subscritor.error('Tipo inválido'));
    }

    return requisicao.pipe(
      map((lista) => lista.map((sistema) => ({ id: sistema.idSistema!, nome: sistema.nome })))
    );
  }

  private associarNoSistema(idEntidade: number): Observable<unknown> {
    const idSistema = this.data.sistema!.idSistema!;
    switch (this.aba) {
      case 'itens':
        return this.sistemaService.associarItem(idSistema, idEntidade);
      case 'npcs':
        return this.sistemaService.associarNPC(idSistema, idEntidade);
      case 'monstros':
        return this.sistemaService.associarMonstro(idSistema, idEntidade);
      case 'personagens':
        return this.sistemaService.associarPersonagem(idSistema, idEntidade);
    }
  }

  private desassociarDoSistema(idEntidade: number): Observable<unknown> {
    const idSistema = this.data.sistema!.idSistema!;
    switch (this.aba) {
      case 'itens':
        return this.sistemaService.desassociarItem(idSistema, idEntidade);
      case 'npcs':
        return this.sistemaService.desassociarNPC(idSistema, idEntidade);
      case 'monstros':
        return this.sistemaService.desassociarMonstro(idSistema, idEntidade);
      case 'personagens':
        return this.sistemaService.desassociarPersonagem(idSistema, idEntidade);
    }
  }

  private associarSistemaNaEntidade(idSistema: number): Observable<unknown> {
    const id = this.data.idEntidade!;
    switch (this.data.tipoEntidade) {
      case 'itens':
        return this.itemService.associarSistema(id, idSistema);
      case 'npcs':
        return this.npcService.associarSistema(id, idSistema);
      case 'monstros':
        return this.monstroService.associarSistema(id, idSistema);
      default:
        return new Observable((subscritor) => subscritor.error('Tipo inválido'));
    }
  }

  private desassociarSistemaDaEntidade(idSistema: number): Observable<unknown> {
    const id = this.data.idEntidade!;
    switch (this.data.tipoEntidade) {
      case 'itens':
        return this.itemService.desassociarSistema(id, idSistema);
      case 'npcs':
        return this.npcService.desassociarSistema(id, idSistema);
      case 'monstros':
        return this.monstroService.desassociarSistema(id, idSistema);
      default:
        return new Observable((subscritor) => subscritor.error('Tipo inválido'));
    }
  }

  private ehMeuPersonagem(personagem: { usuario: Usuario | { idUsuario: number } }): boolean {
    const idUsuario = (personagem.usuario as Usuario)?.idUsuario ??
      (personagem.usuario as { idUsuario: number })?.idUsuario;
    return idUsuario === this.userContext.currentUserId();
  }
}
