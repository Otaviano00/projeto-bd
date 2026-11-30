import { Campanha } from './campanha.model';
import { Personagem } from './personagem.model';

export interface SessaoPK {
  idCampanha: number;
  numeroSessao: number;
}

export interface Sessao {
  id?: SessaoPK;
  campanha?: Campanha;
  dataHora: string; // formato ISO LocalDateTime
  resumoNarrativo?: string | null;
  createdAt?: string;
  finishedAt?: string | null;
}

export interface PersonagemSessaoPK {
  idPersonagem: number;
  idCampanha: number;
  numeroSessao: number;
}

export interface PersonagemSessao {
  id: PersonagemSessaoPK;
  personagem?: Personagem;
  sessao?: Sessao;
}
