import { Component, computed, input } from '@angular/core';
import { typeColor } from '../../../core/models/pokemon-type.model';
import { effectivenessLabel } from '../../../leveling/utils/effectiveness-label';
import { dexNumber } from '../../../shared/utils/text-format';
import { HunterResult } from '../../models/hunter-result.model';

/** Uma linha do ranking de caçadores: posição, Pokémon, golpe principal e efetividade. */
@Component({
  selector: 'app-hunter-row',
  standalone: false,
  templateUrl: './hunter-row.component.html',
  styleUrl: './hunter-row.component.scss',
  host: { '[class.hunter--first]': 'position() === 1' },
})
export class HunterRowComponent {
  readonly result = input.required<HunterResult>();
  readonly position = input.required<number>();

  protected readonly dex = computed(() => dexNumber(this.result().species.id));
  protected readonly moveColor = computed(() => typeColor(this.result().mainMove.type));
  protected readonly effectiveness = computed(() =>
    effectivenessLabel(this.result().mainEffectiveness),
  );
}
