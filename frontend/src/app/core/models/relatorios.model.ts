export interface ResumoCampanha {
  idCampanha: number;
  nome: string;
  status: string;
  nomeMestre: string;
  nomeSistema: string;
  totalSessoes: number;
  totalPersonagens: number;
  totalNpcs: number;
  totalCenarios: number;
  ultimaSessao?: string | null;
}

export interface InventarioPersonagem {
  idPersonagem: number;
  nome: string;
  status: string;
  tiposDeItem: number;
  totalItens: number;
}

export interface ItemRanking {
  idItem: number;
  nome: string;
  personagens: number;
  quantidadeTotal: number;
}

export interface PersonagemAssiduo {
  idPersonagem: number;
  nome: string;
}

export interface CampanhaParada {
  idCampanha: number;
  nome: string;
  ultimaSessao?: string | null;
}

export interface MestreEJogador {
  idUsuario: number;
  nome: string;
  campanhasComoMestre: number;
  personagens: number;
}
