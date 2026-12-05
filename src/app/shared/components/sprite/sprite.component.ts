import { Component, computed, inject, input } from '@angular/core';
import { RankingDataService } from '../../../core/services/ranking-data.service';

/** Colunas da folha `sprites/sheet.png`; precisa bater com o gerador da folha. */
export const SPRITE_SHEET_COLUMNS = 26;

/** Recorta o sprite de um Pokémon da folha única de sprites. */
@Component({
  selector: 'app-sprite',
  standalone: false,
  template: '',
  styleUrl: './sprite.component.scss',
  host: {
    '[style.--sprite-size.px]': 'size()',
    '[style.--sprite-column]': 'position().column',
    '[style.--sprite-row]': 'position().row',
  },
})
export class SpriteComponent {
  private readonly data = inject(RankingDataService);

  readonly slug = input.required<string>();
  readonly size = input(40);

  protected readonly position = computed(() => {
    const index = this.data.dataset()?.spriteIndex[this.slug()] ?? 0;
    return { column: index % SPRITE_SHEET_COLUMNS, row: Math.floor(index / SPRITE_SHEET_COLUMNS) };
  });
}
