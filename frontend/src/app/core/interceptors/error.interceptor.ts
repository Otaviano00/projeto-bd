import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { catchError, throwError } from 'rxjs';
import { ProblemDetail } from '../models/problem-detail.model';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const snackBar = inject(MatSnackBar);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      let mensagem = 'Ocorreu um erro inesperado';

      if (error.status === 0) {
        mensagem = 'Não foi possível conectar ao servidor. Verifique se o backend está em execução.';
      } else if (error.error && typeof error.error === 'object') {
        const problem = error.error as ProblemDetail;
        if (problem.detail) {
          mensagem = problem.detail;
        } else if (problem.title) {
          mensagem = problem.title;
        } else if (typeof error.error === 'string') {
          mensagem = error.error;
        }
      } else if (typeof error.error === 'string' && error.error.trim().length > 0) {
        mensagem = error.error;
      } else {
        switch (error.status) {
          case 400:
            mensagem = 'Dados da requisição inválidos.';
            break;
          case 404:
            mensagem = 'Recurso não encontrado.';
            break;
          case 409:
            mensagem = 'Conflito de integridade ou regra de negócio violada.';
            break;
          case 500:
            mensagem = 'Erro interno no servidor.';
            break;
          default:
            mensagem = `Erro ${error.status}: ${error.statusText || 'Falha na requisição'}`;
        }
      }

      snackBar.open(mensagem, 'Fechar', {
        duration: 5000,
        horizontalPosition: 'right',
        verticalPosition: 'top',
        panelClass: ['error-snackbar']
      });

      return throwError(() => error);
    })
  );
};
