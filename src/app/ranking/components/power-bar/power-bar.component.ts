import { Component, input } from '@angular/core';
import { typeColor } from '../../../core/models/pokemon-type.model';
import { BarSegment } from '../../models/ranked-pokemon.model';

/** Barra empilhada: um bloco por golpe, na cor do tipo do golpe. */
@Component({
  selector: 'app-power-bar',
  standalone: false,
  templateUrl: './power-bar.component.html',
  styleUrl: './power-bar.component.scss',
})
export class PowerBarComponent {
  readonly segments = input.required<BarSegment[]>();
  /** Largura preenchida do trilho, de 0 a 100. */
  readonly fillPercent = input.required<number>();
  /** Texto para leitor de tela, ex.: `Nota de combate: 165,7`. */
  readonly label = input('');

  protected segmentColor(segment: BarSegment): string {
    return segment.type ? typeColor(segment.type) : 'var(--color-theme)';
  }
}
