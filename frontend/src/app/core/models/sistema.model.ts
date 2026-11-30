import { TipoFicha } from './enums.model';
import { Item } from './item.model';
import { Monstro } from './monstro.model';
import { NPC } from './npc.model';
import { Personagem } from './personagem.model';

export interface Sistema {
  idSistema?: number;
  nome: string;
  editora?: string | null;
  edicao?: string | null;
  livroRegras?: string | null;
}

export interface FichasTemplatePK {
  numeroFicha?: number;
  idSistema: number;
}

export interface FichasTemplate {
  id?: FichasTemplatePK;
  sistema?: Sistema;
  tipo: TipoFicha;
}

export interface SistemaPersonagemPK {
  idSistema: number;
  idPersonagem: number;
}

export interface SistemaPersonagem {
  id: SistemaPersonagemPK;
  sistema?: Sistema;
  personagem?: Personagem;
  temFicha?: boolean;
}

export interface SistemaMonstroPK {
  idSistema: number;
  idMonstro: number;
}

export interface SistemaMonstro {
  id: SistemaMonstroPK;
  sistema?: Sistema;
  monstro?: Monstro;
  temFicha?: boolean;
}

export interface SistemaNpcPK {
  idSistema: number;
  idNpc: number;
}

export interface SistemaNpc {
  id: SistemaNpcPK;
  sistema?: Sistema;
  npc?: NPC;
  temFicha?: boolean;
}

export interface SistemaItemPK {
  idSistema: number;
  idItem: number;
}

export interface SistemaItem {
  id: SistemaItemPK;
  sistema?: Sistema;
  item?: Item;
  temFicha?: boolean;
}
