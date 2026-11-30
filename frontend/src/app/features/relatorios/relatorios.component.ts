import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatTabsModule } from '@angular/material/tabs';
import {
  Campanha,
  CampanhaParada,
  CampanhaService,
  InventarioPersonagem,
  ItemRanking,
  MestreEJogador,
  PersonagemAssiduo,
  RelatorioService,
  ResumoCampanha,
  UserContextService,
  Usuario,
  UsuarioService
} from '../../core';

@Component({
  selector: 'app-relatorios',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressSpinnerModule,
    MatSelectModule,
    MatTabsModule
  ],
  templateUrl: './relatorios.component.html',
  styleUrl: './relatorios.component.scss'
})
export class RelatoriosComponent implements OnInit {
  private readonly relatorioService = inject(RelatorioService);
  private readonly campanhaService = inject(CampanhaService);
  private readonly usuarioService = inject(UsuarioService);
  private readonly userContext = inject(UserContextService);

  campanhas: Campanha[] = [];
  usuarios: Usuario[] = [];

  resumo: ResumoCampanha[] = [];
  campanhasParadas: CampanhaParada[] = [];
  assiduos: PersonagemAssiduo[] = [];
  inventario: InventarioPersonagem[] = [];
  mestresEJogadores: MestreEJogador[] = [];
  rankingItens: ItemRanking[] = [];

  campanhaSelecionada?: number;
  usuarioSelecionado?: number;
  dias = 30;
  limite = 10;

  carregando: Record<string, boolean> = {};
  erros: Record<string, string> = {};

  ngOnInit(): void {
    this.carregarResumo();
    this.carregarCampanhasParadas();
    this.carregarMestresEJogadores();
    this.carregarRanking();
    this.carregarSeletores();
  }

  carregarResumo(): void {
    this.iniciar('resumo');
    this.relatorioService.resumoDasCampanhas().subscribe({
      next: (dados) => {
        this.resumo = dados;
        this.finalizar('resumo');
      },
      error: () => this.falhar('resumo', 'Não foi possível carregar o resumo das campanhas.')
    });
  }

  carregarCampanhasParadas(): void {
    this.iniciar('paradas');
    this.relatorioService.campanhasParadas(Math.max(1, this.dias || 30)).subscribe({
      next: (dados) => {
        this.campanhasParadas = dados;
        this.finalizar('paradas');
      },
      error: () => this.falhar('paradas', 'Não foi possível encontrar campanhas paradas.')
    });
  }

  carregarAssiduos(): void {
    if (!this.campanhaSelecionada) {
      this.assiduos = [];
      return;
    }

    this.iniciar('assiduos');
    this.relatorioService.personagensAssiduos(this.campanhaSelecionada).subscribe({
      next: (dados) => {
        this.assiduos = dados;
        this.finalizar('assiduos');
      },
      error: () => this.falhar('assiduos', 'Não foi possível consultar a assiduidade.')
    });
  }

  carregarInventario(): void {
    if (!this.usuarioSelecionado) {
      this.inventario = [];
      return;
    }

    this.iniciar('inventario');
    this.relatorioService.inventario(this.usuarioSelecionado).subscribe({
      next: (dados) => {
        this.inventario = dados;
        this.finalizar('inventario');
      },
      error: () => this.falhar('inventario', 'Não foi possível consultar o inventário.')
    });
  }

  carregarMestresEJogadores(): void {
    this.iniciar('mestres');
    this.relatorioService.mestresEJogadores().subscribe({
      next: (dados) => {
        this.mestresEJogadores = dados;
        this.finalizar('mestres');
      },
      error: () => this.falhar('mestres', 'Não foi possível carregar a atuação dos participantes.')
    });
  }

  carregarRanking(): void {
    this.iniciar('ranking');
    this.relatorioService.itensMaisPossuidos(Math.max(1, this.limite || 10)).subscribe({
      next: (dados) => {
        this.rankingItens = dados;
        this.finalizar('ranking');
      },
      error: () => this.falhar('ranking', 'Não foi possível carregar o ranking de itens.')
    });
  }

  private carregarSeletores(): void {
    this.campanhaService.listar().subscribe({
      next: (campanhas) => {
        this.campanhas = campanhas;
        this.campanhaSelecionada ??= campanhas[0]?.idCampanha;
        this.carregarAssiduos();
      },
      error: () => this.erros['seletores'] = 'Não foi possível carregar as campanhas dos filtros.'
    });

    this.usuarioService.listar().subscribe({
      next: (usuarios) => {
        this.usuarios = usuarios;
        this.usuarioSelecionado = this.userContext.currentUserId() ?? usuarios[0]?.idUsuario;
        this.carregarInventario();
      },
      error: () => this.erros['seletores'] = 'Não foi possível carregar os participantes dos filtros.'
    });
  }

  private iniciar(chave: string): void {
    this.carregando[chave] = true;
    delete this.erros[chave];
  }

  private finalizar(chave: string): void {
    this.carregando[chave] = false;
  }

  private falhar(chave: string, mensagem: string): void {
    this.carregando[chave] = false;
    this.erros[chave] = mensagem;
  }
}
