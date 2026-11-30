import { Visibilidade } from './enums.model';
import { Usuario } from './usuario.model';

export interface AnotacaoPK {
  idUsuario: number;
  numeroAnotacao: number;
}

export interface Anotacao {
  id?: AnotacaoPK;
  usuario?: Usuario;
  titulo: string;
  conteudo?: string | null;
  visibilidade?: Visibilidade;
  createdAt?: string;
  updatedAt?: string;
}
