import { StatusCampanha, StatusCampanhaNPC } from './enums.model';
import { Usuario } from './usuario.model';
import { Sistema } from './sistema.model';
import { NPC } from './npc.model';
import { Cenario } from './cenario.model';

export interface Campanha {
  idCampanha?: number;
  mestre: Usuario | { idUsuario: number };
  sistema: Sistema | { idSistema: number };
  nome: string;
  descricao?: string | null;
  historia?: string | null;
  status?: StatusCampanha;
  createdAt?: string;
  finishedAt?: string | null;
}

export interface CampanhaNpcPK {
  idCampanha: number;
  idNpc: number;
}

export interface CampanhaNpc {
  id: CampanhaNpcPK;
  campanha?: Campanha;
  npc?: NPC;
  status?: StatusCampanhaNPC;
}

export interface CampanhaCenarioPK {
  idCampanha: number;
  idCenario: number;
}

export interface CampanhaCenario {
  id: CampanhaCenarioPK;
  campanha?: Campanha;
  cenario?: Cenario;
}
