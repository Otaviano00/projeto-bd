export interface Usuario {
  idUsuario?: number;
  nome: string;
  email: string;
  hashSenha?: string;
  dataNascimento: string; // formato YYYY-MM-DD
  createdAt?: string;
}
