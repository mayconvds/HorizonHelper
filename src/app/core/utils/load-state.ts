import { Signal, computed } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Observable, catchError, map, of } from 'rxjs';

/** Dados carregados uma vez, vistos como signals pela tela. */
export interface LoadState<T> {
  /** Os dados; `undefined` enquanto carregam ou se a carga falhou. */
  readonly value: Signal<T | undefined>;
  /** A carga falhou: a tela troca o skeleton pela mensagem de erro. */
  readonly failed: Signal<boolean>;
}

interface LoadSnapshot<T> {
  value: T | undefined;
  failed: boolean;
}

/**
 * Converte uma carga única em signals sem relançar o erro. Com `toSignal` puro, um erro na
 * requisição seria relançado em toda leitura do signal e a página ficaria presa no carregamento.
 * Precisa de contexto de injeção (campo de um serviço ou componente).
 *
 * @param source$ A carga; só o primeiro valor ou o erro importam.
 * @returns O valor e a marca de falha, ambos como signals.
 */
export function toLoadState<T>(source$: Observable<T>): LoadState<T> {
  const loading: LoadSnapshot<T> = { value: undefined, failed: false };
  const snapshot = toSignal(
    source$.pipe(
      map((value): LoadSnapshot<T> => ({ value, failed: false })),
      catchError(() => of<LoadSnapshot<T>>({ value: undefined, failed: true })),
    ),
    { initialValue: loading },
  );
  return {
    value: computed(() => snapshot().value),
    failed: computed(() => snapshot().failed),
  };
}
