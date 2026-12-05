import { Component, computed, input } from '@angular/core';
import { HuntResult } from '../../models/hunt-result.model';
import { effectivenessLabel } from '../../utils/effectiveness-label';
import { typeColor } from '../../../core/models/pokemon-type.model';

/** Quantas habilidades aparecem direto na linha; as demais ficam em "+N habilidades". */
export const SKILLS_SHOWN = 4;
/** A barra de vida é fatiada em até 12 hits; acima disso mostra o número. */
const MAX_LIFE_SLICES = 12;

/** Uma hunt do ranking: selvagem, vida em hits, hits por habilidade, abates e EXP. */
@Component({
  selector: 'app-hunt-row',
  standalone: false,
  templateUrl: './hunt-row.component.html',
  styleUrl: './hunt-row.component.scss',
  host: { '[class.row--first]': 'position() === 1' },
})
export class HuntRowComponent {
  readonly result = input.required<HuntResult>();
  readonly position = input.required<number>();
  /** Habilidade escolhida no formulário, destacada entre as demais. */
  readonly skillId = input('');

  protected readonly typeColor = typeColor;
  protected readonly effectiveness = computed(() =>
    effectivenessLabel(this.result().mainEffectiveness),
  );
  protected readonly slices = computed(() =>
    Array.from({ length: Math.min(this.result().hitsMax, MAX_LIFE_SLICES) }, (_, index) => index),
  );
  protected readonly manySlices = computed(() => this.result().hitsMax > MAX_LIFE_SLICES);
  protected readonly shownSkills = computed(() => this.result().skills.slice(0, SKILLS_SHOWN));
  protected readonly otherSkills = computed(() => this.result().skills.slice(SKILLS_SHOWN));
}
