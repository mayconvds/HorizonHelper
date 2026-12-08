import { Component, computed, inject, input } from '@angular/core';
import { RankingDataService } from '../../../core/services/ranking-data.service';
import { LIGHT_TEXT_TYPES, typeColor } from '../../../core/models/pokemon-type.model';

/** Tamanho do chip: o padrão das listas e os maiores do Bônus de EXP. */
export type TypeChipSize = 'sm' | 'md' | 'lg';

/** Chip com a cor de um tipo; opcionalmente com o ícone do tipo. */
@Component({
  selector: 'app-type-chip',
  standalone: false,
  templateUrl: './type-chip.component.html',
  styleUrl: './type-chip.component.scss',
  host: {
    '[style.background]': 'color()',
    '[class.type-chip--light-text]': 'lightText()',
    '[class.type-chip--md]': "size() === 'md'",
    '[class.type-chip--lg]': "size() === 'lg'",
  },
})
export class TypeChipComponent {
  private readonly data = inject(RankingDataService);

  readonly type = input.required<string>();
  readonly withIcon = input(false);
  readonly size = input<TypeChipSize>('sm');

  protected readonly color = computed(() => typeColor(this.type()));
  protected readonly lightText = computed(() => LIGHT_TEXT_TYPES.has(this.type()));
  protected readonly iconFile = computed(() => this.data.dataset()?.typeIcons[this.type()]);
}
