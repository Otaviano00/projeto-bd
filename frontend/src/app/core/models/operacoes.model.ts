import { Campanha } from './campanha.model';

export interface CampanhaCompletaRequest {
  campanha: Campanha;
  idsNpcs?: number[];
  idsCenarios?: number[];
}

export interface EncerramentoCampanha {
  campanha: Campanha;
  sessoesEncerradas: number;
}

export interface RenumeracaoSessoes {
  idCampanha: number;
  totalSessoes: number;
}
