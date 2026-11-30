import { StatusPersonagem } from './enums.model';
import { Usuario } from './usuario.model';
import { Item } from './item.model';

export interface Personagem {
  idPersonagem?: number;
  usuario: Usuario | { idUsuario: number };
  nome: string;
  status?: StatusPersonagem;
  temImagem?: boolean;
  createdAt?: string;
}

export interface PersonagemItemPK {
  idPersonagem: number;
  idItem: number;
}

export interface PersonagemItem {
  id: PersonagemItemPK;
  personagem?: Personagem;
  item?: Item;
  quantidade: number;
}
