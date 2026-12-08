import { DestroyRef, Injectable, inject, signal } from '@angular/core';

/** De quanto em quanto tempo o relógio da tela anda; a contagem do bônus só mostra minutos. */
export const CLOCK_TICK_MS = 30_000;

/** Hora atual como signal, para a tela trocar o dia do bônus e a contagem sem recarregar. */
@Injectable({ providedIn: 'root' })
export class ClockService {
  private readonly current = signal(new Date());

  /** O momento atual, atualizado a cada `CLOCK_TICK_MS`. */
  readonly now = this.current.asReadonly();

  constructor() {
    const timer = setInterval(() => this.current.set(new Date()), CLOCK_TICK_MS);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }
}
