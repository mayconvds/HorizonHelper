import { Injectable, signal } from '@angular/core';
import { MoveData } from '../../core/models/ranking-dataset.model';

/** O que o tooltip mostra: um golpe ou um Pokémon dentro de uma linha evolutiva. */
export type TooltipContent =
  { kind: 'move'; move: MoveData } | { kind: 'pokemon'; slug: string; chainOwner: string };

export interface TooltipState {
  content: TooltipContent;
  /** Ponto da tela onde o tooltip se ancora (acima dele). */
  x: number;
  y: number;
}

/** Estado único do tooltip da página; só um fica aberto por vez. */
@Injectable({ providedIn: 'root' })
export class TooltipService {
  private readonly current = signal<TooltipState | null>(null);
  readonly state = this.current.asReadonly();

  show(content: TooltipContent, x: number, y: number): void {
    this.current.set({ content, x, y });
  }

  hide(): void {
    this.current.set(null);
  }
}
